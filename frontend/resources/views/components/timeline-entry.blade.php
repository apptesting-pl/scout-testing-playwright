<div class="flex items-start space-x-3 py-2 border-b last:border-0" data-testid="timeline-entry" data-entry-id="{{ $entry['id'] }}">
    <span class="text-sm font-mono text-gray-500 w-12 flex-shrink-0" data-testid="entry-minute">{{ $entry['matchTime'] ?? '-' }}'</span>
    <span class="text-xs px-2 py-0.5 rounded bg-gray-100 flex-shrink-0" data-testid="entry-type">{{ str_replace('_', ' ', $entry['entryType']) }}</span>
    <span class="text-sm flex-1" data-testid="entry-competitor">{{ $entry['competitor'] ?? '' }}</span>
    <span class="text-sm {{ ($entry['confirmed'] ?? false) ? 'text-green-600' : 'text-gray-400' }}" data-testid="entry-confirmed">
        {{ ($entry['confirmed'] ?? false) ? '✓' : '○' }}
    </span>
</div>
