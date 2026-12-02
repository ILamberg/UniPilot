import React from 'react';
import {createRoot} from 'react-dom/client';
import UniPilot from './unipilot';
class Boundary extends React.Component<{children:React.ReactNode},{error:boolean}>{state={error:false};static getDerivedStateFromError(){return {error:true}}render(){return this.state.error?<main style={{padding:40,fontFamily:'sans-serif'}}><h1>UniPilot</h1><p>The workspace could not load. / تعذر تحميل مساحة العمل.</p><button onClick={()=>location.reload()}>Retry / حاول مجدداً</button></main>:this.props.children}}
createRoot(document.getElementById('root')!).render(<Boundary><UniPilot/></Boundary>);
