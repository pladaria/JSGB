
var gbRunInterval;
var gbFpsInterval;
var gbFrameDuration=70224/4194304*1000;
var gbNextFrameTime=0;

function gb_Frame() {
  gbEndFrame=false;
  while (!(gbEndFrame||gbPause)) {
    if (!gbHalt) OP[MEMR(PC++)](); else gbCPUTicks=4;
    if (gbIME) gbInterrupts[gbRegIE & gbRegIF]();
    gb_TIMER_Control();
    if (gbIsBreakpoint) if (gbBreakpointsList.indexOf(PC)>=0) {
      gb_Pause();
      gb_Toggle_Debugger(true);
    }  
  }
}

function gb_Step(){
  if (!gbHalt) OP[MEMR(PC++)](); else gbCPUTicks=4;
  if (gbIME) gbInterrupts[gbRegIE & gbRegIF]();
  gb_TIMER_Control();
  gb_Dump_All();
}

function gb_Schedule_Frame() {
  if (gbPause) return;
  gb_Frame();
  gbNextFrameTime+=gbFrameDuration;
  var now=performance.now();
  // Do not execute a large burst after the tab or the main thread was blocked.
  if (gbNextFrameTime<now-gbFrameDuration*2) gbNextFrameTime=now+gbFrameDuration;
  gbRunInterval=setTimeout(gb_Schedule_Frame,Math.max(0,gbNextFrameTime-now));
}

function gb_Run() {
  if (!gbPause) return;
  gbPause=false;
  gb_Audio_Resume();
  $('BR').disabled=1;
  $('BP').disabled=0;
  $('BS').disabled=1;
  gbFpsInterval=setInterval(gb_Show_Fps,1000);
  // Produce one frame immediately. This primes the audio queue before the
  // first Web Audio callback and removes the initial underrun.
  gb_Frame();
  gbNextFrameTime=performance.now()+gbFrameDuration;
  gbRunInterval=setTimeout(gb_Schedule_Frame,gbFrameDuration);
}

function gb_Pause() {
  if (gbPause) return;
  gbPause=true;
  gb_Audio_Pause();
  $('BR').disabled=0;
  $('BP').disabled=1;
  $('BS').disabled=0;
  clearTimeout(gbRunInterval);
  clearInterval(gbFpsInterval);
  $('STATUS').innerHTML='Pause';
  gb_Dump_All();        
}

function gb_Insert_Cartridge(fileName, Start) {
  gb_Pause();
  gbSeconds = 0;
  gbFrames  = 0;
  gb_Init_Debugger();
  gb_Init_Audio();
  gb_Init_Memory();
  gb_Init_LCD();
  gb_Init_Interrupts();
  gb_Init_CPU();
  gb_Init_Input();
  gb_ROM_Load('roms/'+fileName);
  gb_Dump_All();
  if (Start) $('BR').onclick();
  else $('BP').onclick();
}
