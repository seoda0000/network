import type { Lesson } from './types'
import { network } from './network'
import { layers } from './layers'
import { ethernet } from './ethernet'
import { nic } from './nic'
import { hub } from './hub'
import { switching } from './switching'
import { ip } from './ip'
import { address } from './address'
import { assign } from './assign'
import { routing } from './routing'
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

/** 1장부터 3장까지는 교재의 절 순서를 따르고, 교재에 없는 내용은 심화로 둔다. */
export const parts = ['1장 컴퓨터 네트워크 시작하기', '2장 물리 계층과 데이터 링크 계층', '3장 네트워크 계층', '심화'] as const
export const lessons: Lesson[] = [
  network, layers,
  ethernet, nic, hub, switching,
  ip, address, assign, routing,
  signal, encoding, modulation, speed, media, sharing, datalink, framing, errors, arq, access,
]
