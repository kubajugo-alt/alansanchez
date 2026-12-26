# writes defects.json for the run of 26 December: the 22 old findings with their state, then the new ones. usage: python3 defects26.py <runFolder>
import json,sys,os
RUN=sys.argv[1];OLD='/home/user/alansanchez/docs/qa/2026-12-25_drowned-bell_picture/'
B='build of 26 December 2026, commit 6c44bb1d (Netlify 6b2f4a261327ca8cbfcec378), frozen copy served locally'
EN='Linux, 4 shared cores, Chromium headless, 1280x720, virtual clock at 30 pictures a second (machine load plays no part); Visual effects Full unless said'
L=json.load(open(OLD+'defects.json'))
ST=json.load(open('oldstate.json')) # id: [status, note, [new evidence]]
for d in L:
    s,n,e=ST[d['id']];d['status']=s;d['build']=B;d['environment']=EN;d['branch_note']='Checked again on 26 December: '+n
    d['evidence']=e+['../2026-12-25_drowned-bell_picture/'+x for x in d['evidence']]
def D(id,title,cat,sev,cls,ch,place,subj,pre,steps,exp,act,freq,imp,ev,cause,rec,acc,eff,known=None):
    d=dict(id=id,title=title,category=cat,severity=sev,classification=cls,basis='observed',location=dict(chapter=ch,place=place,subject=subj),build=B,environment=EN,preconditions=pre,steps=steps,expected=exp,actual=act,frequency=freq,reproduced=True,impact=imp,evidence=ev,suspected_cause=cause,recommendation=rec,acceptance_criteria=acc,effort=eff,status='open',branch_note='New in this run.')
    if known:d['known_as']=known
    L.append(d)
exec(open('new.py').read())
A='../../../art/stills/still_';FILES={'PIC-023':['ze_shaking','ze_ready','ze_slap1','ze_please','ze_look'],'PIC-024':['ze_kiss','ze_wall','ze_captain'],'PIC-025':['cop_wall','cop_floor','cop_salute','cop_cap','cop_dare','cop_key'],'PIC-026':['store_kiss']}
for d in L:
    if d['id'] in FILES: d['evidence']=[A+x+'.jpg' for x in FILES[d['id']]]
    if d['id']=='PIC-030': d['evidence']=['evidence/PIC-030/slow_line.txt']
    if d['id']=='PIC-029': d['evidence']=['evidence/PIC-029/door_letters.jpg','evidence/PIC-029/entering.jpg']
SV={'P0':0,'P1':1,'P2':2,'P3':3,'P4':4};L.sort(key=lambda d:(SV[d['severity']],d['id']))
json.dump(L,open(RUN+'/defects.json','w'),indent=1,ensure_ascii=False);print(len(L),{s:sum(d['status']==s for d in L) for s in('open','fixed','regressed')})
for d in L:
    for e in d['evidence']: assert os.path.exists(os.path.join(RUN,e)),e
