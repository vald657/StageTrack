<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Services\StatsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /** Fonctionnalité 7 : statistiques. */
    public function stats(StatsService $stats): JsonResponse
    {
        return response()->json($stats->dashboard());
    }

    /** Fonctionnalité 9 : journal d'audit. */
    public function audit(Request $request): JsonResponse
    {
        return response()->json(
            AuditLog::with('user:id,name,role')
                ->when($request->query('action'), fn ($q, $a) => $q->where('action', 'like', "$a%"))
                ->when($request->query('user_id'), fn ($q, $u) => $q->where('user_id', $u))
                ->when($request->query('subject_type'), fn ($q, $t) => $q->where('subject_type', $t))
                ->latest('created_at')
                ->paginate(50)
        );
    }
}
