<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class BuatAdmin extends Command
{
    protected $signature = 'rt:buat-admin
        {--nama= : Nama lengkap}
        {--email= : Email untuk login}
        {--telepon= : Nomor telepon (opsional)}
        {--peran=ketua_rt : ketua_rt, bendahara, sekretaris, atau petugas}';

    protected $description = 'Membuat akun pengurus pertama. Proyek ini sengaja tidak memakai seeder data contoh.';

    public function handle(): int
    {
        $data = [
            'name' => $this->option('nama') ?: $this->ask('Nama lengkap'),
            'email' => $this->option('email') ?: $this->ask('Email'),
            'phone' => $this->option('telepon'),
            'role' => $this->option('peran'),
            'password' => $this->secret('Kata sandi (minimal 8 karakter)'),
        ];

        $validator = Validator::make($data, [
            'name' => 'required|string|max:150',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|regex:/^[0-9+]{8,16}$/|unique:users,phone',
            'role' => 'required|in:'.implode(',', array_diff(array_keys(config('rt.peran')), [User::ROLE_WARGA])),
            'password' => 'required|string|min:8',
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $pesan) {
                $this->error($pesan);
            }

            return self::FAILURE;
        }

        DB::transaction(fn () => User::create([...$data, 'is_active' => true]));
        $this->info("Akun {$data['role']} untuk {$data['email']} berhasil dibuat.");

        return self::SUCCESS;
    }
}
