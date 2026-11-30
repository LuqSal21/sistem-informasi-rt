<?php

namespace App\Http\Requests;

use App\Models\TransactionCategory;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class TransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'jenis' => 'required|in:income,expense',
            'tanggal' => 'required|date|before_or_equal:today',
            'kategori_id' => 'required|integer|exists:transaction_categories,id',
            'nominal' => 'required|integer|min:1|max:999999999999',
            'deskripsi' => 'required|string|max:500',
            'bukti' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:4096',
            'hapus_bukti' => 'sometimes|boolean',
        ];
    }

    public function dataTransaksi(): array
    {
        return [
            'type' => $this->input('jenis'),
            'transaction_date' => $this->input('tanggal'),
            'category_id' => (int) $this->input('kategori_id'),
            'amount' => (int) $this->input('nominal'),
            'description' => $this->input('deskripsi'),
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $category = TransactionCategory::find($this->input('kategori_id'));

            if ($category->type !== $this->input('jenis')) {
                $validator->errors()->add('kategori_id', 'Jenis kategori tidak sesuai dengan jenis transaksi.');
            } elseif (! $category->is_active) {
                $validator->errors()->add('kategori_id', 'Kategori ini sudah tidak aktif.');
            }
        });
    }
}
