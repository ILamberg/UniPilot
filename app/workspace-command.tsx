import {ArrowUpRight,CornerDownLeft} from 'lucide-react';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {Command,CommandInput,CommandList,CommandEmpty,CommandGroup,CommandItem} from '@/components/ui/command';
import type {NavigationGroup} from './navigation-groups';

type Match={id:string;kind:string;title:string|{en:string;ar:string};company?:string};

export default function WorkspaceCommand({open,onOpenChange,query,onQueryChange,matches,groups,labels,available,locale,t,txt,go}:{
  open:boolean;onOpenChange:(open:boolean)=>void;query:string;onQueryChange:(query:string)=>void;
  matches:Match[];groups:NavigationGroup[];labels:Record<string,string>;available:string[];
  locale:string;t:(value:string)=>string;txt:(value:unknown)=>string;go:(route:string)=>void;
}){
  const navigate=(route:string)=>{if(!available.includes(route))return;go(route);onOpenChange(false);onQueryChange('')};
  const results=matches.filter(item=>available.includes(item.kind==='course'?'learning':'opportunities')).slice(0,8);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="search-dialog command-palette" dir={locale==='ar'?'rtl':'ltr'}>
      <DialogHeader><DialogTitle>{locale==='ar'?'انتقل بسرعة':'Go anywhere'}</DialogTitle><DialogDescription>{locale==='ar'?'ابحث في الصفحات والفرص والتعلّم المتاح لك':'Find pages, opportunities, and learning available to you'}</DialogDescription></DialogHeader>
      <Command loop><div className="command-search-row"><CommandInput autoFocus placeholder={t('Search anything…')} value={query} onValueChange={onQueryChange}/></div>
        <CommandList><CommandEmpty>{t('No matching results')}</CommandEmpty>
          {results.length>0&&<CommandGroup heading={locale==='ar'?'نتائج البحث':'Search results'}>{results.map(item=><CommandItem key={item.kind+item.id} value={`${txt(item.title)} ${item.company||''}`} onSelect={()=>navigate(item.kind==='course'?'learning':'opportunities')}><span className="command-page-dot" aria-hidden="true"/><span>{txt(item.title)}</span>{item.company&&<small>{item.company}</small>}<ArrowUpRight size={15} aria-hidden="true"/></CommandItem>)}</CommandGroup>}
          {groups.map(group=><CommandGroup key={group.id} heading={group.title}>{group.items.map(id=><CommandItem key={id} value={`${t(labels[id]||id)} ${group.title}`} onSelect={()=>navigate(id)}><span className="command-page-dot" aria-hidden="true"/><span>{t(labels[id]||id)}</span><ArrowUpRight size={15} aria-hidden="true"/></CommandItem>)}</CommandGroup>)}
        </CommandList>
      </Command>
      <div className="command-palette-help"><span><kbd>↑</kbd><kbd>↓</kbd>{locale==='ar'?' للتنقل':' to navigate'}</span><span><CornerDownLeft size={13} aria-hidden="true"/>{locale==='ar'?' للفتح':' to open'}</span><span><kbd>Esc</kbd>{locale==='ar'?' للإغلاق':' to close'}</span></div>
    </DialogContent>
  </Dialog>;
}
