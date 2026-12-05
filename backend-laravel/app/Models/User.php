<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'users';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $fillable = ['id','username','name','email','password','role','nim','organization','faculty','avatar','phone','status'];
    protected $hidden = ['password','remember_token'];
    protected function casts(): array { return ['password' => 'hashed']; }
}
