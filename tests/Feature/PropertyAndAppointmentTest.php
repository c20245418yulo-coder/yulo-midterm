<?php

namespace Tests\Feature;

use App\Models\Agent;
use App\Models\Client;
use App\Models\Property;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PropertyAndAppointmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_users_can_create_a_property(): void
    {
        $this->actingAs(User::factory()->create());
        $agent = Agent::create(['agent_name' => 'Avery Agent']);

        $this->get(route('properties.create'))->assertOk();

        $this->post(route('properties.store'), [
            'agent_id' => $agent->id,
            'property_code' => 'prop-001',
            'property_type' => 'Apartment',
            'listing_price' => '250000.00',
        ])->assertRedirect(route('properties.index'));

        $this->assertDatabaseHas('properties', [
            'agent_id' => $agent->id,
            'property_code' => 'PROP-001',
            'property_type' => 'Apartment',
            'listing_price' => '250000.00',
        ]);
    }

    public function test_property_code_is_generated_automatically(): void
    {
        $this->actingAs(User::factory()->create());
        $agent = Agent::create(['agent_name' => 'Avery Agent']);

        $this->post(route('properties.store'), [
            'agent_id' => $agent->id,
            'property_type' => 'Apartment',
            'listing_price' => '250000.00',
        ])->assertRedirect(route('properties.index'));

        $this->assertDatabaseHas('properties', [
            'agent_id' => $agent->id,
            'property_type' => 'Apartment',
            'listing_price' => '250000.00',
        ]);

        $property = Property::query()->first();
        $this->assertMatchesRegularExpression('/^PROP-\d{3}$/', $property->property_code);
    }

    public function test_townhouse_and_studio_are_not_available_for_new_properties(): void
    {
        $this->actingAs(User::factory()->create());
        $agent = Agent::create(['agent_name' => 'Avery Agent']);

        $this->assertSame(['Condo', 'House', 'Apartment', 'Villa', 'Commercial'], Property::propertyTypeOptions());

        foreach (['Townhouse', 'Studio'] as $propertyType) {
            $this->from(route('properties.create'))
                ->post(route('properties.store'), [
                    'agent_id' => $agent->id,
                    'property_type' => $propertyType,
                    'listing_price' => '350000.00',
                ])
                ->assertSessionHasErrors('property_type');
        }
    }

    public function test_property_photo_upload_accepts_webp_and_rejects_other_formats_or_oversized_images(): void
    {
        Storage::fake('public');
        $this->actingAs(User::factory()->create());
        $agent = Agent::create(['agent_name' => 'Avery Agent']);
        $webpContent = file_get_contents(base_path('public/images/properties/house.webp'));

        $this->post(route('properties.store'), [
            'agent_id' => $agent->id,
            'property_type' => 'House',
            'listing_price' => '350000.00',
            'image' => UploadedFile::fake()->createWithContent('house.webp', $webpContent),
        ])->assertRedirect(route('properties.index'));

        $property = Property::query()->firstOrFail();
        $this->assertStringEndsWith('.webp', $property->image_path);
        Storage::disk('public')->assertExists($property->image_path);

        $this->from(route('properties.create'))->post(route('properties.store'), [
            'agent_id' => $agent->id,
            'property_type' => 'House',
            'listing_price' => '350000.00',
            'image' => UploadedFile::fake()->image('house.jpg'),
        ])->assertSessionHasErrors('image');

        $oversizedWebp = str_pad($webpContent, 2 * 1024 * 1024 + 1, ' ');
        $this->from(route('properties.create'))->post(route('properties.store'), [
            'agent_id' => $agent->id,
            'property_type' => 'House',
            'listing_price' => '350000.00',
            'image' => UploadedFile::fake()->createWithContent('large-house.webp', $oversizedWebp),
        ])->assertSessionHasErrors('image');
    }

    public function test_bundled_property_photos_are_webp_under_two_megabytes(): void
    {
        $paths = glob(base_path('public/images/properties/*')) ?: [];

        $this->assertNotEmpty($paths);

        foreach ($paths as $path) {
            $contents = file_get_contents($path);

            $this->assertSame('webp', strtolower(pathinfo($path, PATHINFO_EXTENSION)));
            $this->assertLessThanOrEqual(2 * 1024 * 1024, filesize($path), basename($path));
            $this->assertSame('RIFF', substr($contents, 0, 4), basename($path));
            $this->assertSame('WEBP', substr($contents, 8, 4), basename($path));
        }
    }

    public function test_property_code_and_price_are_loaded_from_the_database(): void
    {
        $this->actingAs(User::factory()->create());
        $agent = Agent::create(['agent_name' => 'Avery Agent']);
        $property = Property::create([
            'agent_id' => $agent->id,
            'property_code' => 'PROP-001',
            'property_type' => 'Apartment',
            'listing_price' => '250000.75',
        ]);

        $this->get(route('properties.show', $property))
            ->assertOk()
            ->assertSee('PROP-001')
            ->assertSee('250000.75');

        $this->assertDatabaseHas('properties', [
            'id' => $property->id,
            'property_code' => 'PROP-001',
            'listing_price' => '250000.75',
        ]);
    }

    public function test_authenticated_users_can_schedule_a_viewing(): void
    {
        $this->actingAs(User::factory()->create());
        $agent = Agent::create(['agent_name' => 'Avery Agent']);
        $client = Client::create([
            'client_name' => 'Casey Client',
            'client_email' => 'casey@example.com',
        ]);
        $property = Property::create([
            'agent_id' => $agent->id,
            'property_code' => 'PROP-001',
            'property_type' => 'Apartment',
            'listing_price' => '250000.00',
        ]);
        $viewingDate = now()->addDays(2)->toDateString();

        $this->get(route('viewing-appointments.create'))->assertOk();

        $this->post(route('viewing-appointments.store'), [
            'client_id' => $client->id,
            'property_id' => $property->id,
            'agent_id' => $agent->id,
            'viewing_date' => $viewingDate,
            'viewing_time' => '10:30',
            'viewing_status' => 'Pending',
        ])->assertRedirect(route('viewing-appointments.index'));

        $this->assertDatabaseHas('viewing_appointments', [
            'client_id' => $client->id,
            'property_id' => $property->id,
            'agent_id' => $agent->id,
            'viewing_date' => "{$viewingDate} 00:00:00",
            'viewing_time' => '10:30',
            'viewing_status' => 'Pending',
        ]);
        $this->assertDatabaseHas('properties', [
            'id' => $property->id,
            'viewing_count' => 1,
        ]);
    }

    public function test_conflicting_property_appointments_are_rejected(): void
    {
        $this->actingAs(User::factory()->create());
        $agent = Agent::create(['agent_name' => 'Avery Agent']);
        $client = Client::create([
            'client_name' => 'Casey Client',
            'client_email' => 'casey@example.com',
        ]);
        $property = Property::create([
            'agent_id' => $agent->id,
            'property_code' => 'PROP-001',
            'property_type' => 'Apartment',
            'listing_price' => '250000.00',
        ]);
        $viewingDate = now()->addDays(2)->toDateString();

        $this->post(route('viewing-appointments.store'), [
            'client_id' => $client->id,
            'property_id' => $property->id,
            'agent_id' => $agent->id,
            'viewing_date' => $viewingDate,
            'viewing_time' => '10:30',
            'viewing_status' => 'Pending',
        ])->assertRedirect(route('viewing-appointments.index'));

        $secondClient = Client::create([
            'client_name' => 'Jordan Client',
            'client_email' => 'jordan@example.com',
        ]);

        $this->from(route('viewing-appointments.create'))
            ->post(route('viewing-appointments.store'), [
                'client_id' => $secondClient->id,
                'property_id' => $property->id,
                'agent_id' => $agent->id,
                'viewing_date' => $viewingDate,
                'viewing_time' => '10:30',
                'viewing_status' => 'Pending',
            ])
            ->assertSessionHasErrors('viewing_time');
    }
}
