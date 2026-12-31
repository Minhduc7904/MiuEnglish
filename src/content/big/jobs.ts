import type { JobId } from '../../characters/people'
import type { Island, Item } from '../types'
import { type Voice, foxy, howTo, part, word } from './kit'

/* Who Took The Cookie? (video of the same name): eight people and their jobs, then the things they drive.
   The eight people are rigged characters (characters/people.tsx); the rides are clay pictures. */
const j = (id: JobId, en: string) => word('jobs', `job_${id}`, en, { prompt: `Find the ${en}!`, sentence: `I am a ${en}.`, art: { k: 'animal', id } })
const v = (id: string, en: string, a = 'a') => word('vehicles', `ride_${id}`, en, { prompt: `Find the ${en}!`, sentence: `This is ${a} ${en}.` })
export const JOBS_ITEMS: Item[] = [
  j('teacher', 'teacher'), j('doctor', 'doctor'), j('firefighter', 'firefighter'), j('pilot', 'pilot'),
  j('farmer', 'farmer'), j('chef', 'chef'), j('police', 'police officer'), j('nurse', 'nurse'),
  v('firetruck', 'fire truck'), v('plane', 'plane'), v('tractor', 'tractor'), v('ambulance', 'ambulance', 'an'),
]

/** dress for work: the hat and the tool of each job (thing ids) */
export const JOB_KIT: Record<string, { who: JobId; hat: string; tool: string }> = {
  job_teacher: { who: 'teacher', hat: 'jb_glasses', tool: 'jb_book' },
  job_doctor: { who: 'doctor', hat: 'jb_mirror', tool: 'jb_stetho' },
  job_firefighter: { who: 'firefighter', hat: 'jb_helmet', tool: 'jb_hose' },
  job_pilot: { who: 'pilot', hat: 'jb_pilotcap', tool: 'jb_wings' },
  job_farmer: { who: 'farmer', hat: 'jb_strawhat', tool: 'jb_fork' },
  job_chef: { who: 'chef', hat: 'jb_chefhat', tool: 'jb_spoon' },
  job_police: { who: 'police', hat: 'jb_policecap', tool: 'jb_badge' },
  job_nurse: { who: 'nurse', hat: 'jb_nursecap', tool: 'jb_kit' },
}
export const JOB_IDS = Object.keys(JOB_KIT)

/** who can help: the problem, what the child does to help (drag a thing into the scene, or hold), and the words on screen */
export const HELP: Record<JobId, { kind: 'drag' | 'hold'; tool: string; problem: string; todo: string }> = {
  teacher: { kind: 'drag', tool: 'jb_book', problem: 'The children want to learn.', todo: 'Give the book to the children!' },
  doctor: { kind: 'drag', tool: 'jb_stetho', problem: 'Teddy is sick.', todo: 'Listen to Teddy!' },
  firefighter: { kind: 'hold', tool: 'jb_hose', problem: 'Oh no, a fire!', todo: 'Hold to spray the water!' },
  pilot: { kind: 'hold', tool: 'ride_plane', problem: 'The plane cannot fly.', todo: 'Hold to fly the plane!' },
  farmer: { kind: 'drag', tool: 'jb_hay', problem: 'The cow is hungry.', todo: 'Give the hay to the cow!' },
  chef: { kind: 'drag', tool: 'jb_soup', problem: 'My friend is hungry.', todo: 'Give the soup to your friend!' },
  police: { kind: 'drag', tool: 'jb_kitten', problem: 'The kitten is lost.', todo: 'Take the kitten home!' },
  nurse: { kind: 'drag', tool: 'jb_bandage', problem: 'Ouch! My knee!', todo: 'Put the bandage on the knee!' },
}

/** drive there: who needs each ride, and where they are */
export const RIDES: Record<string, { job: string; place: string; verb: string }> = {
  ride_firetruck: { job: 'job_firefighter', place: 'jb_firestation', verb: 'Drive' },
  ride_plane: { job: 'job_pilot', place: 'jb_airport', verb: 'Fly' },
  ride_tractor: { job: 'job_farmer', place: 'jb_farm', verb: 'Drive' },
  ride_ambulance: { job: 'job_nurse', place: 'jb_hospital', verb: 'Drive' },
}

const en = (id: string) => JOBS_ITEMS.find((i) => i.id === id)!.en
export const JOBS_LINES: Voice[] = [
  howTo('uniform', 'Listen! Who am I? Give me my hat and my tool.'),
  foxy('jb_notmine', 'No, that is not mine!'),
  howTo('whoHelps', 'Somebody needs help! Listen. Then tap the right helper.'),
  ...Object.entries(HELP).flatMap(([id, h]) => [
    foxy(`jb_help_${id}`, `${h.problem} Who can help? The ${en(`job_${id}`)}!`, '-10%'),
    foxy(`jb_do_${id}`, h.todo),
    foxy(`jb_thanks_${id}`, `Thank you, ${en(`job_${id}`)}!`),
  ]),
  howTo('cookieDetective', 'The cookie jar is empty! Listen. Then tap the person I say.'),
  foxy('jb_whotook', 'Who took the cookie from the cookie jar?', '-10%'),
  ...JOB_IDS.map((id) => foxy(`jb_isit_${id.slice(4)}`, `Is it the ${en(id)}?`, '-10%')),
  foxy('jb_notme', 'Who, me? Not me!'),
  foxy('jb_itwasme', 'Yes! It was me! Sorry!'),
  foxy('jb_share', 'Cookies for everybody!'),
  howTo('driveTo', 'Listen! Tap the right one. Then drag it along the road.'),
  ...Object.entries(RIDES).flatMap(([id, r]) => [
    foxy(`jb_need_${id.slice(5)}`, `The ${en(r.job)} needs the ${en(id)}!`, '-10%'),
    foxy(`jb_drive_${id.slice(5)}`, `${r.verb} the ${en(id)} to the ${en(r.job)}!`, '-10%'),
  ]),
]

export const jobs: Island = {
  id: 'jobs', title: 'Who Took The Cookie?', tone: 'gold', host: { k: 'animal', id: 'chef' }, scene: 'playground', music: 'toys',
  levels: [
    part('jobs', 1, ['job_teacher', 'job_doctor', 'job_firefighter', 'job_pilot'], { find: 'town', pop: 'balloon' },
      [{ type: 'learn' }, { type: 'find' }, { type: 'uniform' }, { type: 'balloonPop', n: 4 }]),
    part('jobs', 2, ['job_farmer', 'job_chef', 'job_police', 'job_nurse'], { find: 'cookie', pop: 'gift' },
      [{ type: 'learn' }, { type: 'whoHelps', from: 'all' }, { type: 'cookieDetective', from: 'all' }, { type: 'balloonPop', from: 'all', n: 5 }, { type: 'cinema', video: 'jobs' }]),
    part('jobs', 3, ['ride_firetruck', 'ride_plane', 'ride_tractor', 'ride_ambulance'], { find: 'road', pop: 'hotair' },
      [{ type: 'learn' }, { type: 'find' }, { type: 'driveTo', from: 'all' }, { type: 'readPick', from: 'all', n: 6 }, { type: 'balloonPop', from: 'all', n: 6 }]),
  ],
}
