<?php

namespace App\Services;

use App\Models\Agent;
use App\Models\Client;
use App\Models\Property;
use App\Models\PropertyInquiry;
use App\Models\ViewingAppointment;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class RealEstateService
{
    /*
    |--------------------------------------------------------------------------
    | REUSABLE SANITIZATION
    |--------------------------------------------------------------------------
    */

    private function sanitizeData(array $data): array
    {
        foreach ($data as $key => $value) {
            if (is_string($value)) {
                $data[$key] = trim(strip_tags($value));
            }
        }

        // Normalize email addresses.
        if (isset($data['client_email'])) {
            $data['client_email'] = strtolower(
                trim($data['client_email'])
            );
        }

        // Normalize property codes.
        if (isset($data['property_code'])) {
            $data['property_code'] = strtoupper(
                preg_replace('/\s+/', '', $data['property_code'])
            );
        }

        // Normalize phone numbers.
        if (isset($data['client_phone'])) {
            $phone = trim($data['client_phone']);
            $hasPlus = str_starts_with($phone, '+');
            $digits = preg_replace('/\D/', '', $phone);

            $data['client_phone'] = ($hasPlus ? '+' : '').$digits;
        }

        return $data;
    }

    private function sanitizeSearch(?string $search): ?string
    {
        if ($search === null) {
            return null;
        }

        $search = trim(strip_tags($search));

        return $search === '' ? null : $search;
    }

    private function paginationLimit(int $perPage): int
    {
        return max(1, min($perPage, 100));
    }

    /*
    |--------------------------------------------------------------------------
    | CLIENTS
    |--------------------------------------------------------------------------
    */

    public function getPaginatedClients(
        int $perPage = 10,
        ?string $search = null
    ): LengthAwarePaginator {
        $search = $this->sanitizeSearch($search);

        return Client::query()
            ->select([
                'id',
                'client_name',
                'client_email',
                'client_phone',
            ])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('client_name', 'like', "%{$search}%")
                        ->orWhere('client_email', 'like', "%{$search}%")
                        ->orWhere('client_phone', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate($this->paginationLimit($perPage))
            ->withQueryString();
    }

    public function createClient(array $data): Client
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data) {
            return Client::create($data);
        });
    }

    public function updateClient(array $data, int $id): Client
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data, $id) {
            $client = Client::findOrFail($id);
            $client->update($data);

            return $client->refresh();
        });
    }

    public function deleteClient(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            return (bool) Client::findOrFail($id)->delete();
        });
    }

    /*
    |--------------------------------------------------------------------------
    | AGENTS
    |--------------------------------------------------------------------------
    */

    public function getPaginatedAgents(
        int $perPage = 10,
        ?string $search = null
    ): LengthAwarePaginator {
        $search = $this->sanitizeSearch($search);

        return Agent::query()
            ->select(['id', 'agent_name'])
            ->when($search, function ($query, $search) {
                $query->where('agent_name', 'like', "%{$search}%");
            })
            ->latest('id')
            ->paginate($this->paginationLimit($perPage))
            ->withQueryString();
    }

    public function createAgent(array $data): Agent
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data) {
            return Agent::create($data);
        });
    }

    public function updateAgent(array $data, int $id): Agent
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data, $id) {
            $agent = Agent::findOrFail($id);
            $agent->update($data);

            return $agent->refresh();
        });
    }

    public function deleteAgent(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            return (bool) Agent::findOrFail($id)->delete();
        });
    }

    /*
    |--------------------------------------------------------------------------
    | PROPERTIES
    |--------------------------------------------------------------------------
    */

    public function getPaginatedProperties(
        int $perPage = 10,
        ?string $search = null
    ): LengthAwarePaginator {
        $search = $this->sanitizeSearch($search);

        return Property::query()
            ->select([
                'id',
                'agent_id',
                'property_code',
                'property_type',
                'listing_price',
                'viewing_count',
                'image_path',
            ])
            ->with([
                'agent:id,agent_name',
            ])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('property_code', 'like', "%{$search}%")
                        ->orWhere('property_type', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate($this->paginationLimit($perPage))
            ->withQueryString();
    }

    public function createProperty(array $data): Property
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data) {
            $data['property_code'] = $this->generateNextPropertyCode();
            $image = $data['image'] ?? null;
            unset($data['image']);

            if ($image instanceof UploadedFile) {
                $data['image_path'] = $image->store('properties', 'public');
            }

            return Property::create($data);
        });
    }

    public function updateProperty(array $data, int $id): Property
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data, $id) {
            $property = Property::findOrFail($id);
            $image = $data['image'] ?? null;
            unset($data['image']);

            // Do not allow an update request to replace the property code.
            unset($data['property_code']);

            if ($image instanceof UploadedFile) {
                if ($property->image_path) {
                    Storage::disk('public')->delete($property->image_path);
                }

                $data['image_path'] = $image->store('properties', 'public');
            }

            $property->update($data);

            return $property->refresh();
        });
    }

    public function generateNextPropertyCode(): string
    {
        $latestCode = Property::query()
            ->orderByDesc('id')
            ->value('property_code');

        $latestNumber = 0;

        if (
            $latestCode &&
            preg_match('/^PROP-(\d+)$/i', $latestCode, $matches)
        ) {
            $latestNumber = (int) $matches[1];
        }

        return sprintf('PROP-%03d', $latestNumber + 1);
    }

    public function deleteProperty(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            return (bool) Property::findOrFail($id)->delete();
        });
    }

    /*
    |--------------------------------------------------------------------------
    | VIEWING APPOINTMENTS
    |--------------------------------------------------------------------------
    */

    public function getPaginatedAppointments(
        int $perPage = 10,
        ?string $search = null
    ): LengthAwarePaginator {
        $search = $this->sanitizeSearch($search);

        return ViewingAppointment::query()
            ->select([
                'id',
                'client_id',
                'property_id',
                'agent_id',
                'viewing_date',
                'viewing_time',
                'viewing_status',
                'client_feedback',
            ])
            ->with([
                'client:id,client_name,client_email',
                'property:id,property_code,property_type,listing_price',
                'agent:id,agent_name',
            ])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('viewing_status', 'like', "%{$search}%")
                        ->orWhere('viewing_date', 'like', "%{$search}%")
                        ->orWhereHas('client', function ($clientQuery) use ($search) {
                            $clientQuery->where(
                                'client_name',
                                'like',
                                "%{$search}%"
                            );
                        })
                        ->orWhereHas('property', function ($propertyQuery) use ($search) {
                            $propertyQuery->where(
                                'property_code',
                                'like',
                                "%{$search}%"
                            );
                        });
                });
            })
            ->latest('viewing_date')
            ->paginate($this->paginationLimit($perPage))
            ->withQueryString();
    }

    public function createViewingAppointment(
        array $data
    ): ViewingAppointment {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data) {
            $data['viewing_status'] = ViewingAppointment::normalizeStatus(
                $data['viewing_status'] ?? 'Pending'
            );

            $this->checkAppointmentConflict($data);

            try {
                $appointment = ViewingAppointment::create($data);
            } catch (QueryException $exception) {
                throw $this->appointmentConflictValidationException(
                    $exception
                );
            }

            if (
                ViewingAppointment::isActiveStatus(
                    $appointment->viewing_status
                )
            ) {
                Property::where('id', $appointment->property_id)
                    ->increment('viewing_count');
            }

            return $appointment;
        });
    }

    public function updateViewingAppointment(
        array $data,
        int $id
    ): ViewingAppointment {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data, $id) {
            $appointment = ViewingAppointment::findOrFail($id);

            $scheduleData = array_merge(
                $appointment->only([
                    'agent_id',
                    'property_id',
                    'client_id',
                    'viewing_date',
                    'viewing_time',
                    'viewing_status',
                ]),
                $data
            );

            $scheduleData['viewing_status'] =
                ViewingAppointment::normalizeStatus(
                    $scheduleData['viewing_status']
                );

            $this->checkAppointmentConflict($scheduleData, $id);

            $oldPropertyId = $appointment->property_id;
            $newPropertyId = $scheduleData['property_id'];

            $oldWasActive = ViewingAppointment::isActiveStatus(
                $appointment->viewing_status
            );

            $newIsActive = ViewingAppointment::isActiveStatus(
                $scheduleData['viewing_status']
            );

            $data['viewing_status'] = $scheduleData['viewing_status'];

            try {
                $appointment->update($data);
            } catch (QueryException $exception) {
                throw $this->appointmentConflictValidationException(
                    $exception
                );
            }

            if ((int) $oldPropertyId !== (int) $newPropertyId) {
                if ($oldWasActive) {
                    Property::where('id', $oldPropertyId)
                        ->where('viewing_count', '>', 0)
                        ->decrement('viewing_count');
                }

                if ($newIsActive) {
                    Property::where('id', $newPropertyId)
                        ->increment('viewing_count');
                }
            } elseif ($oldWasActive !== $newIsActive) {
                if ($newIsActive) {
                    Property::where('id', $newPropertyId)
                        ->increment('viewing_count');
                } else {
                    Property::where('id', $newPropertyId)
                        ->where('viewing_count', '>', 0)
                        ->decrement('viewing_count');
                }
            }

            return $appointment->refresh();
        });
    }

    public function deleteViewingAppointment(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            $appointment = ViewingAppointment::findOrFail($id);

            if (
                ViewingAppointment::isActiveStatus(
                    $appointment->viewing_status
                )
            ) {
                Property::where('id', $appointment->property_id)
                    ->where('viewing_count', '>', 0)
                    ->decrement('viewing_count');
            }

            return (bool) $appointment->delete();
        });
    }

    /*
    |--------------------------------------------------------------------------
    | APPOINTMENT CONFLICT CHECKING
    |--------------------------------------------------------------------------
    */

    private function checkAppointmentConflict(
        array $data,
        ?int $ignoreId = null
    ): void {
        if (
            empty($data['property_id']) ||
            empty($data['agent_id']) ||
            empty($data['client_id']) ||
            empty($data['viewing_date']) ||
            empty($data['viewing_time'])
        ) {
            return;
        }

        $status = ViewingAppointment::normalizeStatus(
            $data['viewing_status'] ?? 'Pending'
        );

        if (! ViewingAppointment::isActiveStatus($status)) {
            return;
        }

        $query = ViewingAppointment::query()
            ->where(function ($q) use ($data) {
                $q->where('property_id', $data['property_id'])
                    ->orWhere('agent_id', $data['agent_id'])
                    ->orWhere('client_id', $data['client_id']);
            })
            ->where('viewing_date', $data['viewing_date'])
            ->where('viewing_time', $data['viewing_time'])
            ->whereNotIn('viewing_status', ['Completed', 'Cancelled']);

        if ($ignoreId !== null) {
            $query->where('id', '!=', $ignoreId);
        }

        $matching = $query->first();

        if ($matching) {
            $message = 'This appointment schedule is already unavailable. Please choose another date or time.';

            if ((int) $matching->agent_id === (int) $data['agent_id']) {
                $message = 'This agent already has an appointment at the selected date and time.';
            } elseif ((int) $matching->client_id === (int) $data['client_id']) {
                $message = 'This client already has an appointment at the selected date and time.';
            } elseif ((int) $matching->property_id === (int) $data['property_id']) {
                $message = 'This property already has an appointment at the selected date and time.';
            }

            throw ValidationException::withMessages([
                'viewing_time' => $message,
            ]);
        }
    }

    private function appointmentConflictValidationException(
        QueryException $exception
    ): ValidationException {
        $details = $exception->getMessage();

        $message = 'This appointment schedule is already unavailable. Please choose another date or time.';

        if (
            str_contains($details, 'agent_id') ||
            str_contains($details, 'unique_agent_viewing_slot')
        ) {
            $message = 'This agent already has an appointment at the selected date and time.';
        } elseif (
            str_contains($details, 'client_id') ||
            str_contains($details, 'unique_client_viewing_slot')
        ) {
            $message = 'This client already has an appointment at the selected date and time.';
        } elseif (
            str_contains($details, 'property_id') ||
            str_contains($details, 'unique_property_viewing_slot')
        ) {
            $message = 'This property already has an appointment at the selected date and time.';
        }

        return ValidationException::withMessages([
            'viewing_time' => $message,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | PROPERTY INQUIRIES
    |--------------------------------------------------------------------------
    */

    public function getPaginatedInquiries(
        int $perPage = 10,
        ?string $search = null
    ): LengthAwarePaginator {
        $search = $this->sanitizeSearch($search);

        return PropertyInquiry::query()
            ->with([
                'client:id,client_name,client_email',
                'property:id,property_code,property_type',
            ])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where(
                        'inquiry_message',
                        'like',
                        "%{$search}%"
                    )
                        ->orWhereHas('client', function ($clientQuery) use ($search) {
                            $clientQuery->where(
                                'client_name',
                                'like',
                                "%{$search}%"
                            );
                        })
                        ->orWhereHas('property', function ($propertyQuery) use ($search) {
                            $propertyQuery->where(
                                'property_code',
                                'like',
                                "%{$search}%"
                            );
                        });
                });
            })
            ->latest('id')
            ->paginate($this->paginationLimit($perPage))
            ->withQueryString();
    }

    public function createInquiry(array $data): PropertyInquiry
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data) {
            return PropertyInquiry::create($data);
        });
    }

    public function updateInquiry(
        array $data,
        int $id
    ): PropertyInquiry {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data, $id) {
            $inquiry = PropertyInquiry::findOrFail($id);
            $inquiry->update($data);

            return $inquiry->refresh();
        });
    }

    public function deleteInquiry(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            return (bool) PropertyInquiry::findOrFail($id)->delete();
        });
    }
}
