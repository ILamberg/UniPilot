import UniPilot from '../unipilot';

// Client-side workspace routes share the same authenticated application shell.
// The catch-all also makes /login, /signup, /welcome and deep links reloadable.
export default async function WorkspaceRoute({params}:{params:Promise<{path:string[]}>}){
  const {path}=await params;
  return <UniPilot initialPath={'/'+path.join('/')}/>;
}
