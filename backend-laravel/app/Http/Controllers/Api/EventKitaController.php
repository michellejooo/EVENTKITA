<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EventKitaController extends Controller
{
    private function publicUser(?User $user): ?array
    {
        if (!$user) return null;
        return [
            'id' => $user->id, 'username' => $user->username, 'name' => $user->name,
            'email' => $user->email, 'role' => $user->role, 'nim' => $user->nim,
            'organization' => $user->organization, 'faculty' => $user->faculty,
            'avatar' => $user->avatar, 'phone' => $user->phone,
            'status' => $user->status, 'createdAt' => $user->created_at?->toISOString(),
        ];
    }

    private function tokenResponse(User $user)
    {
        return response()->json(['token' => $user->createToken('eventkita-web')->plainTextToken, 'user' => $this->publicUser($user)]);
    }

    public function health()
    {
        return response()->json(['ok' => true, 'database' => DB::connection()->getDriverName()]);
    }

    public function authStatus()
    {
        return response()->json([
            'hasEnvAdminPasscode' => filled(env('ADMIN_PASSCODE')),
            'adminClaimed' => User::where('role', 'admin')->where('status', 'active')->exists(),
            'hasEnvPanitiaPasscode' => filled(env('PANITIA_PASSCODE')),
            'panitiaClaimed' => User::where('role', 'panitia')->where('status', 'active')->exists(),
            'hasEnvMahasiswaPasscode' => filled(env('MAHASISWA_PASSCODE')),
            'seededProfiles' => User::whereNull('password')->get()->map(fn ($u) => [
                'id' => $u->id, 'username' => $u->username, 'name' => $u->name,
                'email' => $u->email, 'role' => $u->role,
            ]),
        ]);
    }

    public function login(Request $request)
    {
        $data = $request->validate(['identifier' => 'required|string', 'password' => 'required|string', 'role' => 'nullable|in:mahasiswa,panitia,admin']);
        $user = User::where(fn ($q) => $q->where('email', $data['identifier'])->orWhere('username', $data['identifier']))
            ->when($data['role'] ?? null, fn ($q, $role) => $q->where('role', $role))->first();

        if ($user && !$user->password) {
            return response()->json(['error' => 'Akun siap diaktifkan. Ulangi kata sandi Anda di bawah untuk melanjutkan.', 'needsActivation' => true, 'role' => $user->role, 'username' => $user->username, 'email' => $user->email], 422);
        }
        if (!$user || $user->status !== 'active' || !Hash::check($data['password'], $user->password)) {
            return response()->json(['error' => 'Username/email atau kata sandi tidak sesuai.'], 401);
        }
        return $this->tokenResponse($user);
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'username' => 'required|string|max:80|unique:users,username',
            'name' => 'required|string|max:150', 'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8', 'role' => 'nullable|in:mahasiswa,panitia',
            'nim' => 'nullable|string', 'organization' => 'nullable|string',
            'faculty' => 'nullable|string', 'phone' => 'nullable|string',
        ]);
        $user = User::create([
            ...$data, 'id' => (string) Str::uuid(), 'role' => $data['role'] ?? 'mahasiswa',
            'password' => Hash::make($data['password']), 'status' => 'active',
        ]);
        return $this->tokenResponse($user);
    }

    public function claimAdmin(Request $request)
    {
        $data = $request->validate(['identifier' => 'required|string', 'password' => 'required|string', 'passcode' => 'required|string']);
        abort_unless(hash_equals((string) env('ADMIN_PASSCODE'), $data['passcode']) && filled(env('ADMIN_PASSCODE')), 403, 'Kode aktivasi Admin tidak valid.');
        $user = User::where(fn ($q) => $q->where('email', $data['identifier'])->orWhere('username', $data['identifier']))->where('role', 'admin')->firstOrFail();
        $user->update(['password' => Hash::make($data['password']), 'status' => 'active']);
        return $this->tokenResponse($user);
    }

    public function claimPanitia(Request $request)
    {
        $data = $request->validate(['identifier' => 'required|string', 'password' => 'required|string', 'passcode' => 'required|string']);
        abort_unless(hash_equals((string) env('PANITIA_PASSCODE'), $data['passcode']) && filled(env('PANITIA_PASSCODE')), 403, 'Kode aktivasi Panitia tidak valid.');
        $user = User::where(fn ($q) => $q->where('email', $data['identifier'])->orWhere('username', $data['identifier']))->where('role', 'panitia')->firstOrFail();
        $user->update(['password' => Hash::make($data['password']), 'status' => 'active']);
        return $this->tokenResponse($user);
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $this->publicUser($request->user())]);
    }

    public function bootstrap(Request $request)
    {
        $user = $request->user();
        $isAdmin = $user->role === 'admin';
        $events = DB::table('events')->orderByDesc('created_at')->get()->map(fn ($e) => $this->eventShape($e));
        return response()->json([
            'user' => $this->publicUser($user),
            'categories' => DB::table('categories')->get()->map(fn ($r) => (array) $r),
            'venues' => DB::table('venues')->get()->map(fn ($r) => ['id'=>$r->id,'name'=>$r->name,'building'=>$r->building,'capacity'=>$r->capacity,'facilities'=>json_decode($r->facilities ?? '[]', true),'active'=>(bool)$r->active]),
            'events' => $events,
            'registrations' => DB::table('registrations')->when(!$isAdmin, fn ($q) => $q->where('user_id', $user->id))->get()->map(fn ($r) => $this->registrationShape($r)),
            'documentations' => DB::table('documentations')->get(),
            'reports' => DB::table('activity_reports')->when(!$isAdmin, fn ($q) => $q->where('organizer_id', $user->id))->get(),
            'proposals' => DB::table('proposals')->when(!$isAdmin, fn ($q) => $q->where('organizer_id', $user->id))->get(),
            'users' => $isAdmin ? User::all()->map(fn ($u) => $this->publicUser($u)) : [],
        ]);
    }

    private function eventShape($e): array
    {
        $a = (array) $e;
        foreach (['rundown','speakers','benefits','requirements'] as $field) $a[$field] = json_decode($a[$field] ?? '[]', true);
        foreach (['poster_url'=>'posterUrl','start_date'=>'startDate','end_date'=>'endDate','start_time'=>'startTime','end_time'=>'endTime','registration_deadline'=>'registrationDeadline','is_online'=>'isOnline','meeting_link'=>'meetingLink','registered_count'=>'registeredCount','organizer_id'=>'organizerId','organizer_name'=>'organizerName','organizer_faculty'=>'organizerFaculty','organizer_avatar'=>'organizerAvatar','organizer_contact'=>'organizerContact','admin_notes'=>'adminNotes'] as $from=>$to) { $a[$to] = $a[$from] ?? null; unset($a[$from]); }
        $a['isOnline'] = (bool) ($a['isOnline'] ?? false); $a['featured'] = (bool) ($a['featured'] ?? false);
        return $a;
    }

    private function registrationShape($r): array
    {
        $a = (array) $r;
        foreach (['ticket_code'=>'ticketCode','event_id'=>'eventId','event_title'=>'eventTitle','event_date'=>'eventDate','event_location'=>'eventLocation','event_category'=>'eventCategory','event_poster'=>'eventPoster','user_id'=>'userId','user_name'=>'userName','user_nim'=>'userNim','user_email'=>'userEmail','user_phone'=>'userPhone','user_faculty'=>'userFaculty','registered_at'=>'registeredAt','checked_in'=>'checkedIn','checked_in_at'=>'checkedInAt'] as $from=>$to) { $a[$to] = $a[$from] ?? null; unset($a[$from]); }
        $a['checkedIn'] = (bool) $a['checkedIn']; return $a;
    }

    public function venues() { return response()->json(['venues' => DB::table('venues')->get()]); }
    public function proposals() { return response()->json(['proposals' => DB::table('proposals')->get()]); }
    public function events() { return response()->json(['events' => DB::table('events')->get()->map(fn ($e) => $this->eventShape($e))]); }
    public function documentations() { return response()->json(['documentations' => DB::table('documentations')->get()]); }
    public function reports() { return response()->json(['reports' => DB::table('activity_reports')->get()]); }

    public function createEvent(Request $request)
    {
        $data = $request->all(); $data['id'] = $data['id'] ?? (string) Str::uuid();
        foreach (['posterUrl'=>'poster_url','startDate'=>'start_date','endDate'=>'end_date','startTime'=>'start_time','endTime'=>'end_time','registrationDeadline'=>'registration_deadline','isOnline'=>'is_online','meetingLink'=>'meeting_link','organizerId'=>'organizer_id','organizerName'=>'organizer_name','organizerFaculty'=>'organizer_faculty','organizerAvatar'=>'organizer_avatar','organizerContact'=>'organizer_contact','adminNotes'=>'admin_notes'] as $from=>$to) { if (array_key_exists($from,$data)) { $data[$to]=$data[$from]; unset($data[$from]); } }
        foreach (['rundown','speakers','benefits','requirements'] as $field) if (isset($data[$field])) $data[$field] = json_encode($data[$field]);
        $data['organizer_id'] = $request->user()->id; $data['organizer_name'] = $request->user()->name;
        DB::table('events')->insert($data + ['created_at'=>now()]);
        $event = DB::table('events')->where('id',$data['id'])->first();
        return response()->json(['event'=>$this->eventShape($event)], 201);
    }

    public function updateEvent(Request $request, string $id)
    {
        $data=$request->all();
        foreach (['posterUrl'=>'poster_url','startDate'=>'start_date','endDate'=>'end_date','startTime'=>'start_time','endTime'=>'end_time','registrationDeadline'=>'registration_deadline','isOnline'=>'is_online','meetingLink'=>'meeting_link','organizerId'=>'organizer_id','organizerName'=>'organizer_name','organizerFaculty'=>'organizer_faculty','organizerAvatar'=>'organizer_avatar','organizerContact'=>'organizer_contact','adminNotes'=>'admin_notes'] as $from=>$to) { if (array_key_exists($from,$data)) { $data[$to]=$data[$from]; unset($data[$from]); } }
        foreach (['rundown','speakers','benefits','requirements'] as $field) if (isset($data[$field])) $data[$field] = json_encode($data[$field]);
        unset($data['id']); DB::table('events')->where('id',$id)->update($data);
        return response()->json(['event'=>$this->eventShape(DB::table('events')->where('id',$id)->first())]);
    }

    public function deleteEvent(string $id) { DB::table('events')->where('id',$id)->delete(); return response()->json(['success'=>true]); }

    public function registerEvent(Request $request)
    {
        $user=$request->user(); $event=DB::table('events')->where('id',$request->input('eventId'))->first();
        abort_unless($event,404,'Event tidak ditemukan.');
        $id=(string)Str::uuid(); $code='EVT-'.strtoupper(Str::random(8));
        DB::table('registrations')->insert(['id'=>$id,'ticket_code'=>$code,'event_id'=>$event->id,'event_title'=>$event->title,'event_date'=>$event->start_date,'event_location'=>$event->location,'event_category'=>$event->category,'event_poster'=>$event->poster_url,'user_id'=>$user->id,'user_name'=>$user->name,'user_nim'=>$user->nim,'user_email'=>$user->email,'user_phone'=>$user->phone,'user_faculty'=>$user->faculty,'registered_at'=>now(),'checked_in'=>false,'created_at'=>now(),'updated_at'=>now()]);
        DB::table('events')->where('id',$event->id)->increment('registered_count');
        return response()->json(['registration'=>$this->registrationShape(DB::table('registrations')->where('id',$id)->first()),'event'=>$this->eventShape(DB::table('events')->where('id',$event->id)->first())],201);
    }

    public function cancelRegistration(string $id)
    {
        $reg=DB::table('registrations')->where('id',$id)->first(); abort_unless($reg,404);
        DB::table('registrations')->where('id',$id)->delete(); DB::table('events')->where('id',$reg->event_id)->decrement('registered_count');
        return response()->json(['success'=>true,'event'=>$this->eventShape(DB::table('events')->where('id',$reg->event_id)->first())]);
    }
}
