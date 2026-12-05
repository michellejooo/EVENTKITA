<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('username')->nullable()->unique();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->enum('role', ['mahasiswa', 'panitia', 'admin']);
            $table->string('nim')->nullable();
            $table->string('organization')->nullable();
            $table->string('faculty')->nullable();
            $table->text('avatar')->nullable();
            $table->string('phone')->nullable();
            $table->enum('status', ['active', 'suspended'])->default('active');
            $table->timestamps();
        });

        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->string('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });

        Schema::create('categories', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('icon')->default('Tag');
            $table->string('color')->default('#7048E8');
            $table->text('description')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('venues', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('building');
            $table->unsignedInteger('capacity')->default(100);
            $table->json('facilities')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('events', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('title');
            $table->string('tagline')->nullable();
            $table->longText('description');
            $table->string('category');
            $table->text('poster_url');
            $table->date('start_date');
            $table->date('end_date');
            $table->string('start_time');
            $table->string('end_time');
            $table->date('registration_deadline');
            $table->string('location');
            $table->boolean('is_online')->default(false);
            $table->text('meeting_link')->nullable();
            $table->unsignedInteger('quota')->default(100);
            $table->unsignedInteger('registered_count')->default(0);
            $table->unsignedBigInteger('price')->default(0);
            $table->string('status')->default('pending');
            $table->string('organizer_id');
            $table->string('organizer_name');
            $table->string('organizer_faculty')->nullable();
            $table->text('organizer_avatar')->nullable();
            $table->string('organizer_contact')->nullable();
            $table->text('admin_notes')->nullable();
            $table->boolean('featured')->default(false);
            $table->json('rundown')->nullable();
            $table->json('speakers')->nullable();
            $table->json('benefits')->nullable();
            $table->json('requirements')->nullable();
            $table->timestamps();
        });

        Schema::create('registrations', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('ticket_code')->unique();
            $table->string('event_id');
            $table->string('event_title');
            $table->date('event_date');
            $table->string('event_location');
            $table->string('event_category');
            $table->text('event_poster');
            $table->string('user_id');
            $table->string('user_name');
            $table->string('user_nim')->nullable();
            $table->string('user_email');
            $table->string('user_phone')->nullable();
            $table->string('user_faculty')->nullable();
            $table->timestamp('registered_at')->nullable();
            $table->boolean('checked_in')->default(false);
            $table->timestamp('checked_in_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->foreign('event_id')->references('id')->on('events')->cascadeOnDelete();
            $table->unique(['event_id', 'user_email']);
        });

        Schema::create('proposals', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('event_id')->nullable();
            $table->string('organizer_id');
            $table->string('organizer_name');
            $table->string('organizer_contact')->nullable();
            $table->string('event_title');
            $table->string('category');
            $table->longText('description');
            $table->longText('proposal_summary');
            $table->text('proposal_doc_url')->nullable();
            $table->date('event_date');
            $table->string('start_time');
            $table->string('end_time');
            $table->unsignedInteger('estimated_participants')->default(50);
            $table->unsignedBigInteger('estimated_budget')->default(0);
            $table->string('venue_id');
            $table->string('venue_name');
            $table->string('booking_status')->default('pending');
            $table->json('logistics')->nullable();
            $table->text('logistics_notes')->nullable();
            $table->string('status')->default('submitted');
            $table->text('admin_notes')->nullable();
            $table->string('reviewed_by')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('documentations', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('event_id');
            $table->string('event_title');
            $table->longText('summary');
            $table->unsignedInteger('attendee_count')->default(0);
            $table->json('photos')->nullable();
            $table->text('video_url')->nullable();
            $table->text('presentation_url')->nullable();
            $table->string('uploaded_by');
            $table->timestamp('uploaded_at')->nullable();
            $table->timestamps();
            $table->foreign('event_id')->references('id')->on('events')->cascadeOnDelete();
        });

        Schema::create('activity_reports', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('event_id');
            $table->string('event_title');
            $table->string('organizer_name');
            $table->string('organizer_id');
            $table->date('submission_date');
            $table->string('status')->default('submitted');
            $table->unsignedBigInteger('total_budget_planned')->default(0);
            $table->unsignedBigInteger('total_budget_realized')->default(0);
            $table->unsignedInteger('target_participants')->default(0);
            $table->unsignedInteger('actual_attendance')->default(0);
            $table->longText('executive_summary');
            $table->longText('outcomes_and_achievements');
            $table->longText('obstacles_and_solutions')->nullable();
            $table->longText('recommendations')->nullable();
            $table->json('budget_breakdown')->nullable();
            $table->text('admin_feedback')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->string('reviewed_by')->nullable();
            $table->timestamps();
            $table->foreign('event_id')->references('id')->on('events')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_reports');
        Schema::dropIfExists('documentations');
        Schema::dropIfExists('proposals');
        Schema::dropIfExists('registrations');
        Schema::dropIfExists('events');
        Schema::dropIfExists('venues');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('personal_access_tokens');
        Schema::dropIfExists('users');
    }
};
