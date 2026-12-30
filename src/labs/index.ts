import type { ComponentType } from 'react'
import { AckLab } from './AckLab'
import { CacheLab } from './CacheLab'
import { CrcLab } from './CrcLab'
import { DelayLab } from './DelayLab'
import { EncodingLab } from './EncodingLab'
import { ModulationLab } from './ModulationLab'
import { RouteLab } from './RouteLab'
import { StuffingLab } from './StuffingLab'
import { SubnetLab } from './SubnetLab'
import { SwitchLab } from './SwitchLab'
import { UrlLab } from './UrlLab'
import { WindowLab } from './WindowLab'

export const labs: { id: string; name: string; about: string; component: ComponentType }[] = [
  { id: 'encoding', name: '선로 부호화', about: '비트를 눌러 바꾸면서 같은 비트열이 방식마다 어떤 전압이 되는지 견줘 보세요.', component: EncodingLab },
  { id: 'modulation', name: '변조', about: '비트가 반송파의 진폭, 주파수, 위상을 어떻게 바꾸는지 살펴보세요.', component: ModulationLab },
  { id: 'delay', name: '지연 시간', about: '크기, 속도, 거리를 바꾸면 도착 시간이 어떻게 달라지는지 계산해 보세요.', component: DelayLab },
  { id: 'stuffing', name: '비트 스터핑', about: '데이터 속에 플래그와 같은 모양이 있을 때 어떤 비트가 끼어드는지 보세요.', component: StuffingLab },
  { id: 'crc', name: 'CRC', about: '나눗셈으로 CRC를 만들고, 비트를 일부러 망가뜨려 오류가 잡히는지 확인하세요.', component: CrcLab },
  { id: 'switch', name: '스위치', about: '프레임을 보내면서 MAC 주소 테이블이 채워지는 과정을 따라가 보세요.', component: SwitchLab },
  { id: 'subnet', name: '서브넷', about: 'IP 주소와 접두사 길이를 바꾸면서 네트워크 부분과 호스트 부분이 어떻게 나뉘는지 보세요.', component: SubnetLab },
  { id: 'route', name: '라우팅 테이블', about: '수신지 주소를 바꾸면 라우터가 어느 경로를 고르는지 확인하세요.', component: RouteLab },
  { id: 'ack', name: '중복 ACK', about: '세그먼트를 일부러 잃어버리면 수신 호스트가 어떤 ACK를 보내는지 보세요.', component: AckLab },
  { id: 'window', name: '수신 윈도우', about: '버퍼가 차고 비는 동안 수신 호스트가 알려 주는 윈도우 값이 어떻게 바뀌는지 보세요.', component: WindowLab },
  { id: 'url', name: 'URL', about: '웹 주소를 바꿔 보면서 어느 부분이 무엇을 뜻하는지 나눠 보세요.', component: UrlLab },
  { id: 'cache', name: 'HTTP 캐시', about: '시간을 보내고 서버의 그림을 바꾸면서 브라우저가 언제 사본을 쓰고 언제 다시 묻는지 보세요.', component: CacheLab },
]
