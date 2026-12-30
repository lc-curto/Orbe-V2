<?php

return [
    // Only complete locales are exposed to users and accepted as active preferences.
    'supported' => [
        'pt-PT' => 'Português (Portugal)',
    ],

    // Planned locales are part of the product architecture but remain unavailable
    // until their Laravel and Inertia/React translation coverage is complete.
    'planned' => [
        'pt-BR' => 'Português (Brasil)',
        'en-GB' => 'English (United Kingdom)',
        'es-ES' => 'Español (España)',
        'fr-FR' => 'Français (France)',
    ],

    'default' => 'pt-PT',
];
