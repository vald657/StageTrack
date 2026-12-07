<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Internship;
use App\Models\ReportAttachment;
use App\Models\WeeklyReport;
use App\Notifications\StageTrackNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class WeeklyReportController extends Controller
{
    public function index(Internship $internship): JsonResponse
    {
        $this->authorize('view', $internship);

        return response()->json($internship->weeklyReports()->with('attachments')->get());
    }

    /** Étudiant : soumettre le rapport d'une semaine (écran « Suivi hebdomadaire »). */
    public function store(Request $request, Internship $internship): JsonResponse
    {
        $this->authorize('actAsIntern', $internship);
        abort_unless($internship->statut === 'en_cours', 422, __('messages.report.internship_closed'));

        $data = $request->validate([
            'semaine' => ['required', 'integer', 'min:1', 'max:60'],
            'activites' => ['required', 'string', 'min:20', 'max:10000'],
            'difficultes' => ['nullable', 'string', 'max:5000'],
            ...$this->attachmentRules(),
        ]);
        abort_if($data['semaine'] > $internship->currentWeek(), 422, __('messages.report.future_week', ['semaine' => $data['semaine']]));
        abort_if($internship->weeklyReports()->where('semaine', $data['semaine'])->exists(), 422, __('messages.report.already_exists', ['semaine' => $data['semaine']]));

        $report = DB::transaction(function () use ($internship, $data, $request) {
            $report = $internship->weeklyReports()->create($data);
            $this->storeAttachments($request, $report);

            return $report;
        });

        $internship->application->offer->company->user->notify(new StageTrackNotification('weekly_report_submitted', [
            'etudiant' => $request->user()->name,
            'semaine' => $report->semaine,
        ], "/entreprise/stages/{$internship->id}"));

        return response()->json($report->load('attachments'), 201);
    }

    /** Étudiant : corriger un rapport renvoyé « à corriger ». */
    public function update(Request $request, WeeklyReport $report): JsonResponse
    {
        $this->authorize('actAsIntern', $report->internship);
        abort_unless($report->statut === 'a_corriger', 422, __('messages.report.not_editable'));

        $data = $request->validate([
            'activites' => ['sometimes', 'string', 'min:20', 'max:10000'],
            'difficultes' => ['nullable', 'string', 'max:5000'],
            ...$this->attachmentRules(),
        ]);
        unset($data['pieces_jointes']);
        $report->update([...$data, 'statut' => 'soumis']);
        $this->storeAttachments($request, $report);

        return response()->json($report->load('attachments'));
    }

    /** Entreprise : valider ou renvoyer à corriger. */
    public function review(Request $request, WeeklyReport $report): JsonResponse
    {
        $this->authorize('actAsHost', $report->internship);
        $data = $request->validate([
            'statut' => ['required', Rule::in(['valide', 'a_corriger'])],
            'commentaire_entreprise' => ['required_if:statut,a_corriger', 'nullable', 'string', 'max:3000'],
        ]);
        $report->update([...$data, 'reviewed_at' => now()]);

        $student = $report->internship->application->student->user;
        $student->notify(new StageTrackNotification('weekly_report_reviewed', [
            'semaine' => $report->semaine,
            'statut' => __("messages.report.statuts.{$report->statut}", [], $student->preferredLocale()),
            'commentaire' => $report->commentaire_entreprise ?: '—',
        ], "/stages/{$report->internship_id}"));

        return response()->json($report);
    }

    public function downloadAttachment(ReportAttachment $attachment): StreamedResponse
    {
        $this->authorize('view', $attachment->report->internship);
        abort_unless(Storage::disk('local')->exists($attachment->path), 404);

        return Storage::disk('local')->download($attachment->path, $attachment->original_name);
    }

    private function attachmentRules(): array
    {
        $c = config('stagetrack.attachments');

        return [
            'pieces_jointes' => ['nullable', 'array', 'max:5'],
            'pieces_jointes.*' => ['file', 'mimes:'.$c['mimes'], 'max:'.$c['max_kb']],
        ];
    }

    private function storeAttachments(Request $request, WeeklyReport $report): void
    {
        foreach ($request->file('pieces_jointes', []) as $file) {
            $report->attachments()->create([
                'path' => $file->store("reports/{$report->internship_id}", 'local'),
                'original_name' => $file->getClientOriginalName(),
                'size' => $file->getSize(),
            ]);
        }
    }
}
