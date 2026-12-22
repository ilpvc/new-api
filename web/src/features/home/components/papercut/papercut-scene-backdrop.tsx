import { useId } from 'react'

import { cn } from '@/lib/utils'

import { PAPERCUT_SCENES, type PapercutSceneId } from './papercut-scenes'

interface PapercutSceneBackdropProps {
  scene: PapercutSceneId
}

const CLOUD_BODY =
  'M0 50C0 30 18 18 36 26C46 2 80 4 90 32C112 24 136 38 138 58H0Z'

function PapercutCloud(props: {
  x: number
  y: number
  scale: number
  opacity: number
  fill: string
  rotate?: number
}) {
  return (
    <g
      transform={`translate(${props.x} ${props.y}) rotate(${props.rotate ?? 0}) scale(${props.scale})`}
      fill={props.fill}
      opacity={props.opacity}
    >
      <path d={CLOUD_BODY} />
      <path
        d='M18 51C20 39 35 35 44 43C50 49 46 60 36 60C29 60 25 54 30 49'
        fill='none'
        stroke='var(--pc-page-bg)'
        strokeWidth='4'
        strokeLinecap='square'
      />
      <circle cx='104' cy='42' r='5' fill='var(--pc-page-bg)' />
    </g>
  )
}

function PapercutBloom(props: {
  x: number
  y: number
  scale: number
  petals?: number
  fill?: string
  centerFill?: string
  rotate?: number
  opacity?: number
}) {
  const petalCount = props.petals ?? 5
  const angles = Array.from(
    { length: petalCount },
    (_, index) => (360 / petalCount) * index
  )

  return (
    <g
      transform={`translate(${props.x} ${props.y}) rotate(${props.rotate ?? 0}) scale(${props.scale})`}
      opacity={props.opacity ?? 1}
    >
      <circle r='36' fill={props.fill ?? 'var(--pc-tomato)'} />
      <g fill='var(--pc-page-bg)'>
        {angles.map((angle) => (
          <path
            key={angle}
            d='M0-5C9-11 11-24 0-29C-11-24-9-11 0-5Z'
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
      <circle r='6' fill={props.centerFill ?? 'var(--pc-mustard)'} />
    </g>
  )
}

function PapercutBird(props: {
  x: number
  y: number
  scale: number
  rotate?: number
  fill: string
  opacity?: number
}) {
  return (
    <g
      transform={`translate(${props.x} ${props.y}) rotate(${props.rotate ?? 0}) scale(${props.scale})`}
      fill={props.fill}
      opacity={props.opacity ?? 1}
    >
      <path d='M0 10C14-4 34-10 52-4C40 0 30 9 24 21L18 36L15 22C2 22-10 17-22 8C-8 14 0 14 0 10Z' />
      <path d='M12 9L24-4L25 12Z' />
      <circle cx='10' cy='9' r='1.8' fill='var(--pc-page-bg)' />
    </g>
  )
}

function ChatBackdrop() {
  return (
    <>
      <g transform='translate(24 742)' opacity='0.2'>
        <circle r='178' fill='var(--pc-tomato)' />
        <g fill='var(--pc-page-bg)'>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <path
              key={angle}
              d='M0-12C16-27 21-59 0-76C-21-59-16-27 0-12Z'
              transform={`rotate(${angle}) translate(0 -86)`}
            />
          ))}
        </g>
        <circle r='48' fill='var(--pc-page-bg)' />
        <circle
          r='62'
          fill='none'
          stroke='var(--pc-page-bg)'
          strokeWidth='3'
          strokeDasharray='4 8'
        />
      </g>

      <PapercutCloud
        x={-36}
        y={82}
        scale={1.5}
        opacity={0.16}
        fill='var(--pc-tomato)'
      />
      <PapercutCloud
        x={118}
        y={72}
        scale={0.86}
        opacity={0.13}
        fill='var(--pc-tomato)'
        rotate={-4}
      />
      <PapercutCloud
        x={1170}
        y={258}
        scale={2.1}
        opacity={0.13}
        fill='var(--pc-tomato)'
        rotate={7}
      />
      <PapercutCloud
        x={1288}
        y={626}
        scale={1.35}
        opacity={0.16}
        fill='var(--pc-mustard-deep)'
        rotate={-6}
      />

      <rect
        x='148'
        y='106'
        width='104'
        height='12'
        fill='var(--pc-mustard)'
        opacity='0.62'
        transform='rotate(-3 148 106)'
      />

      <g opacity='0.58'>
        <path
          d='M-18 884C84 868 132 816 206 782C264 756 304 714 356 698'
          fill='none'
          stroke='var(--pc-ink)'
          strokeWidth='11'
          strokeLinecap='square'
        />
        <path
          d='M158 814C178 790 202 778 236 770M114 848C146 838 172 818 192 792'
          fill='none'
          stroke='var(--pc-ink)'
          strokeWidth='6'
          strokeLinecap='square'
        />
        <PapercutBloom x={214} y={778} scale={0.82} fill='var(--pc-tomato)' />
        <PapercutBloom
          x={302}
          y={722}
          scale={0.62}
          fill='var(--pc-tomato)'
          rotate={18}
        />
        <PapercutBloom
          x={102}
          y={834}
          scale={0.52}
          fill='var(--pc-mustard)'
          rotate={-14}
        />
      </g>

      <PapercutBird
        x={1120}
        y={128}
        scale={1.02}
        rotate={-9}
        fill='var(--pc-ink)'
        opacity={0.45}
      />
      <PapercutBird
        x={1256}
        y={184}
        scale={0.68}
        rotate={8}
        fill='var(--pc-tomato)'
        opacity={0.58}
      />
      <PapercutBird
        x={1002}
        y={826}
        scale={0.56}
        rotate={-18}
        fill='var(--pc-tomato)'
        opacity={0.44}
      />

      <path
        d='M0 892C120 862 212 892 330 878C456 862 552 892 688 880C824 868 918 892 1046 878C1174 864 1302 892 1440 874V900H0Z'
        fill='var(--pc-paper-deep)'
        opacity='0.7'
      />
      <path
        d='M0 900C154 878 248 894 392 886C536 878 648 898 792 888C946 878 1084 896 1228 884C1326 876 1390 884 1440 880V900Z'
        fill='var(--pc-tomato)'
        opacity='0.18'
      />
    </>
  )
}

function CreateBackdrop() {
  return (
    <>
      <g transform='translate(1248 126)' opacity='0.6'>
        <circle r='112' fill='var(--pc-mustard)' opacity='0.46' />
        <circle r='82' fill='var(--pc-paper-light)' />
        <circle
          r='96'
          fill='none'
          stroke='var(--pc-tomato)'
          strokeWidth='4'
          strokeDasharray='10 9'
          opacity='0.4'
        />
      </g>

      <PapercutCloud
        x={-24}
        y={270}
        scale={1.38}
        opacity={0.18}
        fill='var(--pc-tomato)'
      />
      <PapercutCloud
        x={998}
        y={342}
        scale={2.22}
        opacity={0.12}
        fill='var(--pc-tomato)'
        rotate={5}
      />
      <PapercutCloud
        x={1292}
        y={682}
        scale={1.28}
        opacity={0.2}
        fill='var(--pc-mustard-deep)'
        rotate={-7}
      />

      <g opacity='0.62'>
        <path
          d='M1444 44C1318 70 1210 112 1138 168C1096 200 1074 238 1058 286'
          fill='none'
          stroke='var(--pc-ink)'
          strokeWidth='10'
          strokeLinecap='square'
        />
        <path
          d='M1280 88C1234 130 1216 172 1214 222M1352 70C1318 126 1306 168 1308 212'
          fill='none'
          stroke='var(--pc-ink)'
          strokeWidth='6'
          strokeLinecap='square'
        />
        <PapercutBloom
          x={1178}
          y={158}
          scale={1.62}
          petals={8}
          fill='var(--pc-tomato)'
        />
        <PapercutBloom
          x={1308}
          y={92}
          scale={1.18}
          petals={8}
          fill='var(--pc-mustard)'
          centerFill='var(--pc-tomato)'
          rotate={12}
        />
        <PapercutBloom
          x={1070}
          y={270}
          scale={1.02}
          petals={8}
          fill='var(--pc-tomato)'
          rotate={-18}
        />
      </g>

      <g opacity='0.56'>
        <path
          d='M-12 892C82 880 132 838 188 804C230 778 274 758 324 740'
          fill='none'
          stroke='var(--pc-ink)'
          strokeWidth='10'
          strokeLinecap='square'
        />
        <path
          d='M166 822C142 796 118 782 92 776M224 772C208 746 184 732 158 724'
          fill='none'
          stroke='var(--pc-ink)'
          strokeWidth='6'
          strokeLinecap='square'
        />
        <PapercutBloom
          x={324}
          y={740}
          scale={1.14}
          petals={8}
          fill='var(--pc-tomato)'
        />
        <PapercutBloom
          x={226}
          y={796}
          scale={0.86}
          petals={8}
          fill='var(--pc-mustard)'
          centerFill='var(--pc-tomato)'
          rotate={20}
        />
        <PapercutBloom
          x={94}
          y={852}
          scale={0.72}
          petals={5}
          fill='var(--pc-tomato)'
          rotate={-10}
        />
      </g>

      <g transform='translate(1124 754) scale(1.32)' opacity='0.62'>
        <path
          d='M6 34C30 10 68 8 98 26C80 48 42 58 8 40L0 52V20Z'
          fill='var(--pc-tomato)'
        />
        <path d='M98 26L132 6L120 28L138 46L100 38Z' fill='var(--pc-mustard)' />
        <path d='M58 18L76 0L78 20L96 14L82 36Z' fill='var(--pc-mustard)' />
        <circle cx='22' cy='31' r='4' fill='var(--pc-page-bg)' />
        <path
          d='M42 26C48 36 50 44 46 52M68 24C74 34 74 42 70 50'
          fill='none'
          stroke='var(--pc-page-bg)'
          strokeWidth='3'
        />
      </g>

      <g fill='var(--pc-tomato)' opacity='0.28'>
        <path d='M492 130C504 120 520 120 528 132C516 136 502 136 492 130Z' />
        <path d='M902 232C914 222 930 222 938 234C926 238 912 238 902 232Z' />
        <path d='M764 104C772 96 784 96 790 106C780 109 770 109 764 104Z' />
        <path d='M1360 434C1372 424 1388 424 1396 436C1384 440 1370 440 1360 434Z' />
      </g>

      <path
        d='M0 890C114 858 212 884 336 876C466 868 560 892 696 882C832 872 936 894 1068 880C1202 866 1318 890 1440 872V900H0Z'
        fill='var(--pc-paper-deep)'
        opacity='0.76'
      />
      <path
        d='M0 900C144 874 254 892 386 882C522 872 640 898 784 888C930 878 1066 896 1204 884C1320 874 1392 884 1440 878V900Z'
        fill='var(--pc-sea-light)'
        opacity='0.3'
      />
    </>
  )
}

function CodeBackdrop() {
  const rawId = useId()
  const id = rawId.replaceAll(/[^a-zA-Z0-9]/g, '')

  return (
    <>
      <defs>
        <pattern
          id={`${id}-fret`}
          width='64'
          height='64'
          patternUnits='userSpaceOnUse'
        >
          <path
            d='M4 4H60V60H20V28H44V44H32'
            fill='none'
            stroke='var(--pc-sea)'
            strokeWidth='3'
            strokeLinejoin='miter'
          />
        </pattern>
      </defs>

      <rect
        x='0'
        y='0'
        width='48'
        height='900'
        fill={`url(#${id}-fret)`}
        opacity='0.12'
      />
      <rect
        x='1392'
        y='0'
        width='48'
        height='900'
        fill={`url(#${id}-fret)`}
        opacity='0.12'
      />
      <rect
        x='0'
        y='852'
        width='1440'
        height='48'
        fill={`url(#${id}-fret)`}
        opacity='0.14'
      />

      <g
        transform='translate(92 458) rotate(45)'
        fill='none'
        stroke='var(--pc-sea)'
        strokeWidth='8'
        strokeLinejoin='miter'
        opacity='0.2'
      >
        <rect x='-40' y='-62' width='78' height='78' />
        <rect x='-62' y='-40' width='78' height='78' />
        <rect x='-40' y='-16' width='78' height='78' />
        <rect x='-16' y='-40' width='78' height='78' />
      </g>

      <g
        transform='translate(1312 628) rotate(45)'
        fill='none'
        stroke='var(--pc-tomato)'
        strokeWidth='7'
        strokeLinejoin='miter'
        opacity='0.2'
      >
        <rect x='-32' y='-50' width='62' height='62' />
        <rect x='-50' y='-32' width='62' height='62' />
        <rect x='-32' y='-14' width='62' height='62' />
        <rect x='-14' y='-32' width='62' height='62' />
      </g>

      <PapercutCloud
        x={-34}
        y={224}
        scale={1.25}
        opacity={0.2}
        fill='var(--pc-sea)'
      />
      <PapercutCloud
        x={1100}
        y={120}
        scale={1.72}
        opacity={0.17}
        fill='var(--pc-tomato)'
        rotate={6}
      />
      <PapercutCloud
        x={1238}
        y={322}
        scale={1.22}
        opacity={0.18}
        fill='var(--pc-sea)'
        rotate={-5}
      />

      <g
        transform='translate(250 196) rotate(-4)'
        fill='var(--pc-mustard)'
        opacity='0.56'
      >
        <rect width='88' height='12' />
      </g>

      <path
        d='M0 900V808L118 720L186 766L272 676L360 754L470 694L564 772L662 712L770 792L884 710L1002 780L1096 704L1202 760L1312 688L1440 762V900Z'
        fill='var(--pc-sea-light)'
        opacity='0.18'
      />
      <path
        d='M0 900V840L150 772L264 820L392 758L522 834L662 786L808 852L946 784L1092 844L1222 796L1348 844L1440 812V900Z'
        fill='var(--pc-sea)'
        opacity='0.2'
      />
      <path
        d='M0 900V874L172 828L322 862L506 824L676 872L842 836L1010 876L1182 834L1338 864L1440 846V900Z'
        fill='var(--pc-paper-deep)'
        opacity='0.64'
      />

      <g transform='translate(948 252)' opacity='0.26'>
        <circle
          cx='0'
          cy='0'
          r='76'
          fill='var(--pc-paper-deep)'
          stroke='var(--pc-sea)'
          strokeWidth='4'
        />
        <circle
          cx='0'
          cy='0'
          r='58'
          fill='none'
          stroke='var(--pc-sea)'
          strokeWidth='3'
        />
        <path
          d='M-74 0H74M0-74V74M-52-52L52 52M52-52L-52 52'
          stroke='var(--pc-sea)'
          strokeWidth='2.6'
        />
      </g>
    </>
  )
}

export function PapercutSceneBackdrop(props: PapercutSceneBackdropProps) {
  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute inset-0 overflow-hidden'
    >
      <svg
        viewBox='0 0 1440 900'
        preserveAspectRatio='xMidYMid slice'
        className='absolute inset-0 size-full'
        fill='none'
      >
        {PAPERCUT_SCENES.map(({ id: scene }) => (
          <g
            key={scene}
            data-hero-scene-backdrop={scene}
            className={cn(
              'transition-opacity duration-300',
              props.scene === scene ? 'opacity-100' : 'opacity-0'
            )}
          >
            {scene === 'chat' && <ChatBackdrop />}
            {scene === 'create' && <CreateBackdrop />}
            {scene === 'code' && <CodeBackdrop />}
          </g>
        ))}
      </svg>
    </div>
  )
}
