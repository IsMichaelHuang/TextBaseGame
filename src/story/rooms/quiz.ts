export interface Question {
  intro: string
  text: string
  answers: string[]
  correct: number[] // numbered from 1
}

export const QUIZ: Question[] = [
  {
    intro: 'Okay, now the first question is:',
    text: 'This should be easy. What does the first amendment state?',
    answers: [
      'Right to Free Speech',
      'Right to bear arms',
      'I am Tyler, the Creator. Look. (Sings Earthquake)',
      'I love my gun and America. I will never leave my house or my ' +
        'pregnant girlfriend if I do not have a 1995 Ford F150.',
    ],
    correct: [1, 4],
  },
  {
    intro: 'Alright, second question is:',
    text: 'How many stars are on the American Flag?',
    answers: ['Enough', '13', '50', 'Not Enough'],
    correct: [3],
  },
  {
    intro: 'Alright, third question is:',
    text: 'Next one. What does Al Gore fear the most?',
    answers: [
      'Climate Change',
      'Man-Bear-Pig',
      'Electoral College',
      'George W. Bush',
    ],
    correct: [2],
  },
  {
    intro: 'Alright, fourth question is:',
    text:
      'This is gonna get hard. What happens if you get scared half to ' +
      'death twice?',
    answers: [
      'You die',
      "C'est la vie",
      'Clutch in the gulag',
      'Bro, just arrest me already.',
    ],
    correct: [1],
  },
  {
    intro: 'Alright, fifth question is:',
    text: 'Aight, last one. What do you think of me?',
    answers: ['A Racist', 'An American', 'A bad cop', 'A friend to my people'],
    correct: [2],
  },
]
