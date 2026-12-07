<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $profile = $request->user()->studentProfile;

        return response()->json([...$profile->toArray(), 'has_cv' => (bool) $profile->cv_path, 'completion' => $profile->completion()]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'filiere' => ['nullable', 'string', 'max:120'],
            'niveau' => ['nullable', 'string', 'max:60'],
            'ville' => ['nullable', 'string', 'max:80'],
            'etablissement' => ['nullable', 'string', 'max:160'],
            'bio' => ['nullable', 'string', 'max:2000'],
            'competences' => ['nullable', 'array', 'max:30'],
            'competences.*' => ['string', 'max:60'],
        ]);
        $profile = $request->user()->studentProfile;
        $profile->update($data);

        return response()->json([...$profile->toArray(), 'has_cv' => (bool) $profile->cv_path, 'completion' => $profile->completion()]);
    }

    public function uploadCv(Request $request): JsonResponse
    {
        $request->validate(['cv' => ['required', 'file', 'mimes:pdf', 'max:5120']]);
        $profile = $request->user()->studentProfile;

        if ($profile->cv_path) {
            Storage::disk('local')->delete($profile->cv_path);
        }
        $profile->update(['cv_path' => $request->file('cv')->store("cv/{$profile->id}", 'local')]);

        return response()->json(['message' => __('messages.saved'), 'completion' => $profile->completion()]);
    }

    public function downloadCv(Request $request): StreamedResponse
    {
        $profile = $request->user()->studentProfile;
        abort_unless($profile->cv_path && Storage::disk('local')->exists($profile->cv_path), 404);

        return Storage::disk('local')->download($profile->cv_path, 'CV.pdf');
    }

    /** L'entreprise télécharge le CV d'un candidat à l'une de ses offres. */
    public function applicantCv(Application $application): StreamedResponse
    {
        $this->authorize('view', $application);
        $profile = $application->student;
        abort_unless($profile->cv_path && Storage::disk('local')->exists($profile->cv_path), 404);

        return Storage::disk('local')->download($profile->cv_path, 'CV-'.str($profile->user->name)->slug().'.pdf');
    }
}
