import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import config from '../scene.json';

const WHITE = '#F6F3FF';
const MUTED = '#A29EB5';
const PURPLE = '#AD83FF';
const ORANGE = '#FFAA7D';
const BG = '#090A12';
const capacityCue = config.beats.find((beat) => beat.id === 'capacity')!;
const backlogCue = config.beats.find((beat) => beat.id === 'backlog')!;
const resultCue = config.beats.find((beat) => beat.id === 'result')!;
type Customer = typeof config.customers[number];

const progress = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
const mix = (from: number, to: number, p: number) => from + (to - from) * p;
const windowX = (lane: number, frame: number) => lane === 0
  ? mix(540, 340, progress(frame, capacityCue.from, capacityCue.from + 30))
  : 790;

const SvgText: React.FC<{x: number; y: number; size: number; children: React.ReactNode; color?: string; anchor?: 'start' | 'middle' | 'end'; opacity?: number}> =
  ({x, y, size, children, color = WHITE, anchor = 'middle', opacity = 1}) => (
    <text x={x} y={y} fontFamily="PingFang SC, Noto Sans SC, sans-serif" fontSize={size} fontWeight={800} textAnchor={anchor} fill={color} opacity={opacity}>{children}</text>
  );

// Stable IDs and absolute event frames carry the same people across all shots.
const positionAt = (customer: Customer, index: number, frame: number) => {
  const aheadLeaving = config.customers.slice(0, index).reduce((total, ahead) =>
    total + progress(frame, ahead.serviceFrom, ahead.serviceFrom + 26), 0);
  const waitingY = 1000 + Math.max(0, index - aheadLeaving) * 105;
  const laneX = windowX(customer.lane, frame);
  if (frame < customer.serviceFrom) {
    const arrival = progress(frame, customer.arrive, customer.arrive + 26);
    return {x: mix(105, 540, arrival), y: mix(1460, waitingY, arrival), opacity: arrival};
  }
  if (frame < customer.serviceTo) {
    const takingPlace = progress(frame, customer.serviceFrom, customer.serviceFrom + 26);
    return {x: mix(540, laneX, takingPlace), y: mix(waitingY, 745, takingPlace), opacity: 1};
  }
  const departure = progress(frame, customer.serviceTo, customer.serviceTo + 30);
  return {x: mix(laneX, 85, departure), y: mix(745, 600, departure), opacity: 1 - departure};
};

const Person: React.FC<{customer: Customer; index: number; frame: number}> = ({customer, index, frame}) => {
  const position = positionAt(customer, index, frame);
  const handling = frame >= customer.serviceFrom + 26 && frame < customer.serviceTo;
  const handled = progress(frame, customer.serviceFrom + 26, customer.serviceTo);
  return <g transform={`translate(${position.x} ${position.y})`} opacity={position.opacity}>
    <circle r="43" fill={handling ? '#2B2045' : '#171724'} stroke={handling ? PURPLE : WHITE} strokeWidth="3"/>
    <circle cy="-11" r="10" fill={WHITE}/>
    <path d="M -21 22 Q 0 -8 21 22" fill="none" stroke={WHITE} strokeWidth="5" strokeLinecap="round"/>
    {handling && <circle r="51" fill="none" stroke={ORANGE} strokeWidth="5" strokeDasharray={`${handled * 320} 320`} transform="rotate(-90)"/>}
    <SvgText x={0} y={76} size={22} color={MUTED}>{index + 1}</SvgText>
  </g>;
};

const ServiceWindow: React.FC<{lane: number; frame: number}> = ({lane, frame}) => {
  const visible = lane === 0 ? 1 : progress(frame, capacityCue.from, capacityCue.from + 27);
  const current = config.customers.find((customer) => customer.lane === lane && frame >= customer.serviceFrom && frame < customer.serviceTo);
  const processing = current ? progress(frame, current.serviceFrom + 26, current.serviceTo) : 0;
  const x = windowX(lane, frame);
  return <g transform={`translate(${x} 745)`} opacity={visible}>
    <rect x="-135" y="-116" width="270" height="260" rx="22" fill="#181326" stroke={current ? PURPLE : '#777186'} strokeWidth="3"/>
    <SvgText x={0} y={-151} size={36}>窗口 {lane + 1}</SvgText>
    <line x1="-92" x2="92" y1="103" y2="103" stroke="#40394F" strokeWidth="9" strokeLinecap="round"/>
    {current && <line x1="-92" x2={-92 + 184 * processing} y1="103" y2="103" stroke={ORANGE} strokeWidth="9" strokeLinecap="round"/>}
    <SvgText x={0} y={194} size={26} color={current ? ORANGE : MUTED}>{current ? '正在办理' : '可以办理'}</SvgText>
  </g>;
};

const Counter: React.FC<{x: number; value: number; label: string; color: string}> = ({x, value, label, color}) => <g>
  <SvgText x={x} y={448} size={30} color={MUTED}>{label}</SvgText>
  <SvgText x={x} y={539} size={78} color={color}>{value}</SvgText>
</g>;

export const MotionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = config.beats.find((item) => frame >= item.from && frame < item.to) ?? config.beats[config.beats.length - 1];
  const arrived = config.customers.filter((customer) => frame >= customer.arrive + 26).length;
  const completed = config.customers.filter((customer) => frame >= customer.serviceTo).length;
  const waiting = config.customers.filter((customer) => frame >= customer.arrive + 26 && frame < customer.serviceFrom).length;
  const secondWindow = progress(frame, capacityCue.from, capacityCue.from + 30);
  const focus = progress(frame, backlogCue.from, backlogCue.from + 32) * (1 - progress(frame, capacityCue.from, capacityCue.from + 32));
  const zoom = 1 + focus * 0.055;
  const conclusion = progress(frame, resultCue.from, resultCue.from + 15);
  const split = beat.caption.indexOf('；');
  const captionLines = split < 0 ? [beat.caption] : [beat.caption.slice(0, split + 1), beat.caption.slice(split + 1)];

  return <AbsoluteFill style={{backgroundColor: BG}}>
    {config.audioSrc && <Audio src={staticFile(config.audioSrc)}/>}
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <defs>
        <radialGradient id="stage"><stop stopColor="#332148" stopOpacity=".65"/><stop offset="1" stopColor={BG} stopOpacity="0"/></radialGradient>
      </defs>
      <rect width="1080" height="1920" fill={BG}/>
      <ellipse cx="540" cy="985" rx="560" ry="650" fill="url(#stage)"/>

      {/* Screen-fixed overlays stay outside the content camera. */}
      <SvgText x={72} y={120} size={26} color={PURPLE} anchor="start">连续解释 / {String(beat.shot).padStart(2, '0')}</SvgText>
      <SvgText x={72} y={234} size={58} anchor="start">{config.title}</SvgText>
      <SvgText x={72} y={325} size={37} color={MUTED} anchor="start">{beat.heading}</SvgText>
      <Counter x={230} value={arrived} label="累计到达" color={WHITE}/>
      <Counter x={840} value={completed} label="累计完成" color={ORANGE}/>

      {/* The camera reveals the backlog, then returns to the same scene for capacity. */}
      <g transform={`translate(540 1050) scale(${zoom}) translate(-540 -1050)`}>
        <path d="M 105 1460 Q 280 1460 540 1415 L 540 988" fill="none" stroke="#575064" strokeWidth="3" strokeDasharray="8 12"/>
        <path d={`M 540 990 Q 540 965 ${windowX(0, frame)} 890`} fill="none" stroke={PURPLE} strokeWidth="4"/>
        <path d="M 540 990 Q 690 955 790 890" fill="none" stroke={PURPLE} strokeWidth="4" opacity={secondWindow}/>
        <SvgText x={115} y={1530} size={26} color={MUTED}>到达</SvgText>
        <SvgText x={118} y={585} size={26} color={MUTED}>完成离开</SvgText>
        <ServiceWindow lane={0} frame={frame}/>
        <ServiceWindow lane={1} frame={frame}/>
        {config.customers.map((customer, index) => <Person key={customer.id} customer={customer} index={index} frame={frame}/>)}
        <SvgText x={840} y={1190} size={30} color={MUTED}>正在排队</SvgText>
        <SvgText x={840} y={1330} size={112} color={focus > 0 ? ORANGE : PURPLE}>{waiting}</SvgText>
      </g>

      <g opacity={conclusion}>
        <line x1="110" x2="970" y1="1475" y2="1475" stroke={PURPLE} strokeWidth="3"/>
        <SvgText x={540} y={1552} size={41}>到达与处理，一起改变等待</SvgText>
      </g>
      <rect x="0" y="1640" width="1080" height="214" fill="#0D0C16"/>
      {captionLines.map((line, index) => <SvgText key={index} x={540} y={captionLines.length === 1 ? 1758 : 1720 + index * 67} size={41}>{line}</SvgText>)}
      <SvgText x={72} y={1888} size={22} color={MUTED} anchor="start">示意案例 · 默认无声 · 时间需按真实配音替换</SvgText>
      <line x1="0" x2={1080 * frame / (config.durationInFrames - 1)} y1="1853" y2="1853" stroke={PURPLE} strokeWidth="5"/>
    </svg>
  </AbsoluteFill>;
};
