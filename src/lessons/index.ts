import type { Lesson } from './types'
import { network } from './network'
import { signal } from './signal'
import { encoding } from './encoding'
import { modulation } from './modulation'
import { speed } from './speed'
import { media } from './media'
import { sharing } from './sharing'
import { datalink } from './datalink'
import { framing } from './framing'
import { errors } from './errors'
import { arq } from './arq'
import { access } from './access'
import { ethernet } from './ethernet'
import { switching } from './switching'

export const parts = ['기초', '물리 계층', '데이터링크 계층'] as const
export const lessons: Lesson[] = [
  network,
  signal, encoding, modulation, speed, media, sharing,
  datalink, framing, errors, arq, access, ethernet, switching,
]
