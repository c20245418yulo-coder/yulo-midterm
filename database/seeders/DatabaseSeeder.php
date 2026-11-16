<?php

namespace Database\Seeders;

use App\Models\Agent;
use App\Models\Client;
use App\Models\Property;
use App\Models\User;
use App\Models\ViewingAppointment;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'milesyulo@gmail.com'],
            [
                'name' => 'Miles Yulo',
                'password' => 'password',
            ],
        );

        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => 'password',
            ],
        );

        $agents = [
            ['agent_name' => 'Olivia Reyes'],
            ['agent_name' => 'Marcus Lee'],
            ['agent_name' => 'Sofia Nguyen'],
        ];

        $agentModels = [];
        foreach ($agents as $agent) {
            $agentModels[] = Agent::firstOrCreate(
                ['agent_name' => $agent['agent_name']],
                $agent,
            );
        }

        $clients = [
            ['client_name' => 'Ava Johnson', 'client_email' => 'ava.johnson@example.com', 'client_phone' => '+1 (415) 555-0148'],
            ['client_name' => 'Daniel Kim', 'client_email' => 'daniel.kim@example.com', 'client_phone' => '+1 (310) 555-0192'],
            ['client_name' => 'Priya Shah', 'client_email' => 'priya.shah@example.com', 'client_phone' => '+44 20 7946 0123'],
            ['client_name' => 'Lucas Martin', 'client_email' => 'lucas.martin@example.com', 'client_phone' => '+61 2 5550 9001'],
            ['client_name' => 'Emma Patel', 'client_email' => 'emma.patel@example.com', 'client_phone' => '+1 (646) 555-0164'],
        ];

        $clientModels = [];
        foreach ($clients as $client) {
            $clientModels[] = Client::firstOrCreate(
                ['client_email' => $client['client_email']],
                $client,
            );
        }

        $properties = [
            ['property_code' => 'PV-104', 'property_type' => 'Apartment', 'listing_price' => 525000, 'agent_id' => $agentModels[0]->id],
            ['property_code' => 'PV-118', 'property_type' => 'Townhouse', 'listing_price' => 760000, 'agent_id' => $agentModels[1]->id],
            ['property_code' => 'PV-122', 'property_type' => 'Villa', 'listing_price' => 1250000, 'agent_id' => $agentModels[2]->id],
            ['property_code' => 'PV-126', 'property_type' => 'Condo', 'listing_price' => 685500, 'agent_id' => $agentModels[0]->id],
            ['property_code' => 'PV-131', 'property_type' => 'House', 'listing_price' => 945000, 'agent_id' => $agentModels[1]->id],
        ];

        $propertyModels = [];
        foreach ($properties as $property) {
            $propertyModels[] = Property::firstOrCreate(
                ['property_code' => $property['property_code']],
                $property,
            );
        }

        $appointmentSeeds = [
            [
                'client_id' => $clientModels[0]->id,
                'property_id' => $propertyModels[0]->id,
                'agent_id' => $agentModels[0]->id,
                'viewing_date' => now()->addDays(2)->format('Y-m-d'),
                'viewing_time' => '10:30:00',
                'viewing_status' => 'Pending',
            ],
            [
                'client_id' => $clientModels[1]->id,
                'property_id' => $propertyModels[1]->id,
                'agent_id' => $agentModels[1]->id,
                'viewing_date' => now()->addDays(4)->format('Y-m-d'),
                'viewing_time' => '14:00:00',
                'viewing_status' => 'Confirmed',
            ],
            [
                'client_id' => $clientModels[2]->id,
                'property_id' => $propertyModels[2]->id,
                'agent_id' => $agentModels[2]->id,
                'viewing_date' => now()->addDays(6)->format('Y-m-d'),
                'viewing_time' => '09:15:00',
                'viewing_status' => 'Completed',
            ],
            [
                'client_id' => $clientModels[3]->id,
                'property_id' => $propertyModels[3]->id,
                'agent_id' => $agentModels[0]->id,
                'viewing_date' => now()->addDays(8)->format('Y-m-d'),
                'viewing_time' => '16:45:00',
                'viewing_status' => 'Pending',
            ],
            [
                'client_id' => $clientModels[4]->id,
                'property_id' => $propertyModels[4]->id,
                'agent_id' => $agentModels[1]->id,
                'viewing_date' => now()->addDays(10)->format('Y-m-d'),
                'viewing_time' => '11:30:00',
                'viewing_status' => 'Cancelled',
            ],
        ];

        foreach ($appointmentSeeds as $appointment) {
            ViewingAppointment::firstOrCreate([
                'agent_id' => $appointment['agent_id'],
                'viewing_date' => $appointment['viewing_date'],
                'viewing_time' => $appointment['viewing_time'],
            ], $appointment);
        }
    }
}
