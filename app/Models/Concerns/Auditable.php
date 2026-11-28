<?php

namespace App\Models\Concerns;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Auth;

/**
 * Mencatat setiap perubahan model ke audit_logs (PRD 7.1: jejak perubahan transaksi).
 * Atribut sensitif dikecualikan lewat properti $auditAbaikan pada model.
 */
trait Auditable
{
    public static function bootAuditable(): void
    {
        foreach (['created', 'updated', 'deleted', 'restored'] as $event) {
            static::registerModelEvent($event, function (Model $model) use ($event) {
                $model->catatAudit($event);
            });
        }
    }

    protected function catatAudit(string $aksi): void
    {
        $abaikan = array_merge(
            ['created_at', 'updated_at', 'updated_by', 'password', 'remember_token'],
            $this->auditAbaikan ?? []
        );

        $lama = null;
        $baru = null;

        if ($aksi === 'updated') {
            $baru = Arr::except($this->getChanges(), $abaikan);
            if (! $baru) {
                return;
            }
            $lama = Arr::only($this->getOriginal(), array_keys($baru));
        } elseif ($aksi === 'created') {
            $baru = Arr::except($this->getAttributes(), $abaikan);
        } elseif ($aksi === 'deleted') {
            $lama = Arr::except($this->getOriginal(), $abaikan);
        }

        AuditLog::create([
            'user_id' => Auth::id(),
            'action' => $aksi,
            'auditable_type' => static::class,
            'auditable_id' => $this->getKey(),
            'old_values' => $lama,
            'new_values' => $baru,
            'ip_address' => app()->runningInConsole() ? null : request()->ip(),
        ]);
    }
}
