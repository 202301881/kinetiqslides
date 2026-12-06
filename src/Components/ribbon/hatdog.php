
public function store(): void
{
    $documentName = trim((string) ($_POST['document'] ?? ''));
    $purpose = trim((string) ($_POST['purpose'] ?? ''));
    $notes = trim((string) ($_POST['notes'] ?? ''));

    $documents = require APP_PATH . '/data/documents.php';
    $selected = null;

    foreach ($documents as $document) {
        if ($document['name'] === $documentName) {
            $selected = $document;
            break;
        }
    }

    if ($selected === null || $purpose === '') {
        $this->fail('Please choose a document and enter the purpose.');
    }

    $type = $selected['type'];
    $count = count(submitted_requests()) + 1;

    store_request(array_merge([
        'id' => 'DR-' . date('Ymd') . '-' . str_pad((string) $count, 4, '0', STR_PAD_LEFT),
        'document' => $selected['name'],
        'category' => $selected['category'],
        'type' => $type,
        'date' => date('M d, Y'),
        'status' => 'pending',
        'purpose' => $purpose,
        'notes' => $notes,
    ], $this->handleAttachment()));

    set_flash('Request submitted. It now appears in your recent requests.', 'success');
}
