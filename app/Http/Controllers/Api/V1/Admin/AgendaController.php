<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AgendaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filter = $request->validate(['q' => 'nullable|string|max:200']);
        $data = Agenda::query()
            ->when(isset($filter['q']), fn ($query) => $query->where('title', 'like', '%'.$filter['q'].'%'))
            ->orderByDesc('starts_at')
            ->orderByDesc('id')
            ->paginate($this->perHalaman($request));

        return response()->json(['data' => $data->items(), 'meta' => $this->meta($data)]);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => Agenda::findOrFail($id)]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validasi($request);
        $data['created_by'] = $request->user()->id;

        return response()->json(['data' => Agenda::create($data)->refresh()], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $agenda = DB::transaction(function () use ($request, $id) {
            $agenda = Agenda::lockForUpdate()->findOrFail($id);
            $request->mergeIfMissing([
                'title' => $agenda->title,
                'starts_at' => $agenda->starts_at->toIso8601String(),
                'ends_at' => $agenda->ends_at?->toIso8601String(),
            ]);
            $agenda->update($this->validasi($request));

            return $agenda->refresh();
        });

        return response()->json(['data' => $agenda]);
    }

    public function destroy(int $id): JsonResponse
    {
        Agenda::findOrFail($id)->delete();

        return response()->json(['message' => 'Agenda dihapus.']);
    }

    private function validasi(Request $request): array
    {
        $data = $request->validate([
            'title' => 'required|string|max:200',
            'description' => 'nullable|string|max:5000',
            'location' => 'nullable|string|max:200',
            'starts_at' => 'required|date',
            'ends_at' => 'nullable|date|after_or_equal:starts_at',
        ]);

        foreach (['starts_at', 'ends_at'] as $kolom) {
            if (isset($data[$kolom])) {
                $data[$kolom] = Carbon::parse($data[$kolom])->setTimezone(config('app.timezone'));
            }
        }

        return $data;
    }
}
