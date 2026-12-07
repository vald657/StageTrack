<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Flag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Signalement d'une offre, d'une entreprise ou d'un utilisateur. */
class FlagController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(array_keys(Flag::TYPES))],
            'id' => ['required', 'integer'],
            'motif' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);
        $target = (Flag::TYPES[$data['type']])::findOrFail($data['id']);

        $flag = Flag::firstOrCreate(
            ['reporter_id' => $request->user()->id, 'flaggable_type' => $data['type'], 'flaggable_id' => $target->id, 'statut' => 'ouvert'],
            ['motif' => $data['motif'], 'description' => $data['description'] ?? null],
        );

        return response()->json(['message' => __('messages.flag.created'), 'flag' => $flag], 201);
    }
}
