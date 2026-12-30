// How the library files each exercise: category, muscle groups to browse by,
// extra equipment beyond dumbbells, and other exercises that train the same thing.
(function (F) {
  F.library = {
    groups: ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Warm-up', 'Stretch'],
    entries: {
      floorPress: { category: 'Upper body push', groups: ['Chest', 'Arms', 'Shoulders'], swaps: ['kneePushup'] },
      kneePushup: { category: 'Upper body push', groups: ['Chest', 'Arms', 'Core'], swaps: ['floorPress'] },
      bentRow: { category: 'Upper body pull', groups: ['Back', 'Shoulders', 'Arms'], swaps: ['supportedRow', 'reverseFly'] },
      supportedRow: { category: 'Upper body pull', groups: ['Back', 'Shoulders', 'Arms'], extra: 'sturdy chair', swaps: ['bentRow'] },
      shoulderPress: { category: 'Upper body push', groups: ['Shoulders', 'Arms'], swaps: ['floorPress', 'reverseFly'] },
      reverseFly: { category: 'Upper body pull', groups: ['Shoulders', 'Back'], swaps: ['bentRow', 'supportedRow'] },
      curl: { category: 'Arms', groups: ['Arms'], swaps: ['bentRow', 'supportedRow'] },
      overheadTriceps: { category: 'Arms', groups: ['Arms'], swaps: ['kickback', 'floorPress'] },
      kickback: { category: 'Arms', groups: ['Arms'], extra: 'sturdy chair', swaps: ['overheadTriceps', 'floorPress'] },
      gobletSquat: { category: 'Lower body', groups: ['Legs', 'Glutes', 'Core'], swaps: ['reverseLunge', 'gluteBridge'] },
      rdl: { category: 'Lower body', groups: ['Legs', 'Glutes', 'Back'], swaps: ['gluteBridge'] },
      reverseLunge: { category: 'Lower body', groups: ['Legs', 'Glutes'], swaps: ['gobletSquat', 'sideLegRaise'] },
      gluteBridge: { category: 'Lower body', groups: ['Glutes', 'Legs', 'Core'], swaps: ['rdl', 'sideLegRaise'] },
      sideLegRaise: { category: 'Lower body', groups: ['Glutes'], swaps: ['gluteBridge', 'reverseLunge'] },
      calfRaise: { category: 'Lower body', groups: ['Legs'], swaps: [] },
      deadBug: { category: 'Core', groups: ['Core'], swaps: ['plank'] },
      sidePlank: { category: 'Core', groups: ['Core'], swaps: ['deadBug', 'plank'] },
      plank: { category: 'Core', groups: ['Core', 'Shoulders'], swaps: ['deadBug', 'sidePlank'] }
    }
  };
})(window.Forge);
