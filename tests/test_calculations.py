import json
import math
import re
import unittest
from fractions import Fraction
from itertools import permutations
from pathlib import Path


class Calculations(unittest.TestCase):
    def check_rows(self, code, items):
        rows = json.loads(Path(f'data/practice-{code}-01.json').read_text(encoding='utf8'))
        for number, expected in items.items():
            q = rows[number-1]
            with self.subTest(question=q['id']):
                option = q['options'][ord(q['key'])-65]
                found = re.search(r'-?[0-9]+(?:[./][0-9]+)?', option.replace('−','-'))
                self.assertIsNotNone(found)
                actual = Fraction(found.group())
                self.assertAlmostEqual(float(actual),float(expected),places=6)

    def test_csat(self):
        self.check_rows('upsc',{
            25:math.lcm(5,7,9)+2,
            26:sum((n%6==0) != (n%10==0) for n in range(1,501)),
            27:sum(str(n).count('5') for n in range(1,160)),
            28:(2**50+3**50)%5,
            29:sum(3600%n==0 for n in range(1,3601,2)),
            30:sum('AB' in s or 'BA' in s for s in map(''.join,permutations('ABCDEFG',3))),
            31:sum(a+b>6 for a in (1,3,5) for b in (1,3,5))/9,
            32:130/(240+130),33:100*(150-135)/(150-120),34:1-1/3-1/4,
            35:80*(1-20/80)**2,36:8*12*3/12-12,37:math.lcm(600//4,600//6),
            38:(1/30)/(1/30+2/60),39:sum(x*(30-x)>=216 for x in range(1,16)),
            40:384/2**3,41:25*16*12*.85,42:18*40+13*46-30*42,
            43:sum(range(9,13))+sum(range(18,21)),45:14/40,
            46:sum(v%3==0 for v in range(63,92,7)),48:math.comb(3,2)*4/math.comb(7,3),
            49:4200/(.5*(1-1/3)*.6),51:(.15-.5*.2+.25*.1)*400,
            52:sum(p[0]!=0 and p[-1]%2==0 for p in permutations(range(4))),
            57:sum(not ('K'in p and 'P'in p or 'L'in p and 'Q'in p)
                   for p in ['KLP','KLQ','KMP','KMQ','LMP','LMQ']),
            63:sum(n*n for n in range(1,4)),64:3*12+1,
            65:((4+1+1)+4+1)*2+6+2,66:next(n for n in range(10,100)
                if n==4*sum(map(int,str(n))) and int(str(n)[::-1])==n+27),
            67:120/5.5,68:sum(p.index('A')<p.index('C') and p.index('B')<p.index('C')
                and p.index('A')<p.index('D') for p in permutations('ABCD')),
            70:(18-6)/(5-3),71:math.comb(3,2),74:100*1.25,
            75:math.ceil(5*(270+220)/500),76:(60-20)*3/5+20,77:.5*4*4,80:36-9+2})

    def test_electrical(self):
        self.check_rows('kerala_ae',{
            1:24/(4+1/(1/6+1/3))*2/3,2:5/(1/4+1/6),
            6:round(20*math.exp(-2/(50e-6*20000)),2),8:10/.2,9:230*10*math.sqrt(1-.8**2)/1000,
            11:3/abs(3-4j),13:3/2,16:4+9+2*.5*math.sqrt(4*9),
            17:120*.003/.02,18:.08*25/2,20:25*(1+.004*60),21:220*40/2200,
            23:math.sqrt(400/900),25:(24-18)**2/3,26:220-.4*30,27:2**2,
            29:960/.8,30:50-720*8/120,31:36*.95,33:1/math.sqrt(3)**2,34:1-1.03,
            35:120*60/900,40:360/24**2*100,41:75/60,42:110**2/100,43:1/2**2,
            46:220+.25*80,47:60*math.tan(math.acos(.6)),49:5*20*10*.8,
            50:150*12+1800*5,51:(10/.0001-1000)/1000,54:300/60,55:30/1200*3600/45,
            56:90*100/60,57:120*2*500e-6,58:1/(2.5*.2),60:120/(1+120*.025),
            61:round(-.4*math.log(.05),1),63:4-1,64:3/12,65:180-145,
            67:8/(2*math.sqrt(64)),70:2**10,72:5%2,73:math.ceil(math.log2(23)),
            74:int('11101010',2)-256,76:-90/15*.25,77:1*(1+30/10)-2*30/10,
            78:5*99/100,79:2**2,80:60*2,81:1000*((12-6)/200-6/600),
            82:round(1/(2*math.pi*10000*1e-8)/1000,2),84:48*.375,85:1-24/60,
            86:math.sqrt((100**2+(-100)**2)/2),87:math.cos(math.pi/3),89:6*50,
            91:400/4**2,92:1800/20,93:2*.9**2,94:4*7.5*12,95:32*8/1600*100,
            96:(9/6)**3,97:70000/(2500*8),99:1e-6/(100*1e-6),
            100:round(100*42*math.pi*1500/30/8000,1)})

    def test_aptitude(self):
        self.check_rows('ssc_cgl',{
            1:39+11+2,3:8+16-1,12:40*6-3*30-40/2,13:12*(4-2),
            15:7+4*3,17:33+24+9-52,21:8*5-8-5,23:math.comb(3,1),24:39/3+4,
            51:125*.88-100,52:4**3-3*4,53:1/(1/6-1/10),54:100-80*.85,
            55:math.hypot(9,12)/2,56:7*(9-5)*12/(5*7-9*3),57:2/(1/12+1/18),
            58:8000*.05**2,59:(.55*30-12)/.45,60:35+(50-26)/12,
            61:7/24+24/7,62:math.lcm(18,24),63:120/.75-100,64:8**2+6**2,
            65:21/3,66:next(n for n in range(3,20) if n*(n-3)==70),
            67:(3+2)/(3-2),68:2*(13+7),69:25000*(108-72)/360,70:3*(1/8-1/24),
            71:5500*36/66,72:7-2*(16-7)/(5-2),73:300*3.6/(54+36),
            74:(2*3+4*5+8*2)/10,75:36*math.sqrt(144/81)})
        self.check_rows('rrb_ntpc',{
            6:int('101101',2),41:(1-.75)/.75,42:27/99,43:(-5-2-8)%9,
            44:math.lcm(12,18,30)/60,45:420*300/math.gcd(420,300)**2,
            46:(350*.2-42)/350*100,47:5400-(6200-5400)*3/2,49:72*14/3.6,
            50:143*8/11,51:47-4,52:(45/3-45/5)/2,53:12/(4-2),54:15*(16-6)/10,
            55:96/8*3-(14-9)**2,56:2*((7+2*9)/5)-9,57:100*(18/15-1),
            58:23*(74/2-23),59:70*22/7*200/100,60:2*1.5*.8*1000,
            61:6*math.sqrt(3)/math.sin(math.pi/3),62:(11+14)/2,
            63:next(i for i in range(1,11) if math.isqrt(180*i)**2==180*i),
            64:4000*(1.1**2-1),65:900*9/(3*360),66:2*18/.6,67:510/.85-510,
            68:(180-63)*5/9,69:pow(7,103,10),70:7.2*50000/100000,72:35*2-3,
            75:math.hypot(9-4,12),81:43-17*2,82:28+9-4+3,85:19-12,
            87:20-7-8,89:2**2,90:81+2*(81-41),94:8/2-1,100:9**2-4**2})
        self.check_rows('banking_ibps_clerk',{
            31:.35*640+.18*450,32:(5/6-3/8)*12/11,33:round(39.9*20.1/4.02),
            34:56+15+3,35:135/.75,36:4900/(2/3+1+5/4),37:2950/1.18,
            38:750*10-720*9,39:240/500*100,40:.25*160+.15*240+30,
            41:160*1.2+240*.9+100,42:2*400*8/2,43:1/(.4/8+1/30),
            44:35000*.28+2500,45:2250/12500/1.5*100,46:10000*(1.04**2-1),
            47:100-112/1.4,48:36*.25/.15-36,49:.4/(1/45-1/60),50:9600/2,
            52:(-7850)%36,53:7*6,54:(24*68+16*78)/40,55:22**2-18**2,
            56:math.comb(3,2)/math.comb(8,2),57:(450-90)/(16-4),58:(165-5*24)*8/3,
            59:(9+12)/2,60:100*(60-42)/120,61:math.sqrt(2025)+12-9,
            63:18*140/12,64:100-100/1.6,65:89*5+1,77:math.hypot(15,8)/2,
            79:60-14-18,82:ord('T')-ord('R')-1,83:10-3-5,84:3-1,
            94:24-18,97:3*4*3,98:84-2,99:next(n for n in range(21,35) if n%4==1 and n%5==0)})

    def test_lesson_examples(self):
        records={}
        for file in Path('batches').glob('*.txt'):
            for line in file.read_text(encoding='utf8').splitlines():
                slug,_,_,_,_,_,example,_,_,solution,_=line.split('|')
                records[slug]=(example,solution)
        # Recalculate results from the givens, including the units at each conversion.
        checks={
            'logdec':(0,f'{math.log(16/2)/3:.3f}'),
            'clay-settle':(0,f'{3*.27*math.log10(2)/1.8:.4f} m'),
            'wetdry':(1,f'{60/.9:.2f} kg'),
            'amortise':(1,str(sum(range(10)))),
            'carrier':(0,str(int(1e20/(8e15-3e15)))),
            'node-test':(0,f'{4/(2+1):.3f} kΩ'),
            'proj':(0,f'({(4+2*3)//5},{2*(4+2*3)//5})'),
            'hysteresis':(1,f'{100*.06/4:g}%'),
            'bar-parallel':(1,f'{27*200/(200+140):.2f} kN'),
            'rr-gcd':(0,f'{math.gcd(252,198)} cm'),
            'up-points':(0,f'{100*(.72*450/(.6*500)-1):g}%'),
            'np-cycle':(0,f'{(300-100)*(5-2)} J'),
            'np-heat':(0,f'{(200*4.2*30-50*336)/(250*4.2):g}°C'),
            'np-shm':(0,f'{8*math.sqrt(25-9):g} cm/s'),
            'np-magnetic':(1,f'{2e5*2*math.pi*2e-8/.1:.3f} m'),
            'np-lines':(1,f'{1240/(13.6*(1-1/9)):.1f} nm'),
            'nc-massfraction':(1,f'{.6/.972:.3f} mol/kg'),
            'nc-buffer':(1,f'{4.8+math.log10(3):.2f}'),
            'nc-spin':(1,f'{math.sqrt(4*6):.2f}'),
            'jm-telescope':(0,str(sum(Fraction(1,k*(k+2)) for k in range(1,5)))),
            'jm-binomial':(1,str(math.comb(5,4)*2**4)),
            'sq-heron':(0,f'{math.sqrt(21*8*7*6):g} cm²'),
            'sq-angle':(1,f'{3*(180-4)//8+10}°'),
            'rrl-three':(1,str(38-12-2)),
            'rrl-order':(1,str(13+18-1-3+2)),
        }
        for slug,(part,expected) in checks.items():
            with self.subTest(slug=slug):
                self.assertIn(expected,records[slug][part])

    def test_advanced_subject_answers(self):
        from itertools import product
        self.check_rows('subject_aptitude',{
            1:(64*32-98)/30,2:45*76/12,3:840/.84,4:35*7/5,5:48*12/.096,
            6:180/(3+20/60),7:.6*15/4,8:64.3-.05,9:215-30,10:4*12*math.sqrt(4900),
            11:6300/(.7*.2),12:3+.75/(1/12+1/18),14:round(100*(88-90*.96)/88,2),
            15:100-75*1.1,16:5*(12/3)+6,17:9*math.log2(8),18:120*25*1.12/112,
            19:((1-.6)*250+140)*.25,20:5+(150+10)/40,22:12+14*1.5,
            23:round(99*(150/15+240/20)/390,2),24:7500/5*8/.8,
            26:(120*.9+80*.75)*5/6,27:18*50/45/.8,28:100*((120-75*1.15)/25-1),
            29:5+.5/(1/10-1/30),30:(14//3)/14,31:(90-6)*60*2/(18*2+24),
            32:174/58*60,33:100*((3*40*1.30+5*24*.90)/240-1),
            34:5400*5/9+300-(5400*4/9+100)*5/4,35:280/4+4*5,
            36:min(x*2100+y*2860 for x,y in product(range(5),repeat=2)
                if x+y<=4 and x*30+y*44>=150),
            37:round((20000*1.1-7000)*1.1**2/2.1),
            38:(1/8+1/16-1/12)/(1/8+1/16+1/12),
            40:(12000-160*40)/80,41:(40+10-35)/(2/3),
            43:(35*72-30*75)/5,44:math.ceil((8*18+14*6)/120),
            46:(110+100-160)*.4,47:2/(1/40+1/60),48:2160/(.9/5-.1),
            49:(15000+.75*12000)/(1-.75*.8),50:1.05*(3*360+200)-600-2*360})
        self.check_rows('subject_maths',{
            1:2*4-5*3,3:18**2/2,5:17-4*(33-17)/4,7:math.sin(math.radians(35))**2+math.sin(math.radians(55))**2,
            8:2**6-1,9:4/16,10:-71%12,11:sum(720%n==0 for n in range(12,721,12)),
            12:math.sqrt(116-100),13:3*360/180+2,14:math.log(3,3)+math.log(1,3),
            15:(25**17+76**12)%100,16:6/2*3,17:4*(9+144),19:2*2,
            20:5*12/2*(52/13)**2,21:2**(9/1.5),22:(3+5)*2**5-5,
            23:math.comb(6,2)*math.comb(5,2),24:-(7-1)/(1-4),25:60*(376/94)**1.5,
            26:3**2/(2**2+1),27:len(set(p for p in permutations('LEVEL') if 'EE' in ''.join(p))),
            28:sum((x-5)*(x+3)<0 and x*x>=4 for x in range(-10,11)),29:19*2,
            31:max(x for x in range(1,16) if x*(15-x)==36),
            32:abs(3*2+4*(-1)-17)/5,33:(16+4+6)/2-4,34:sum(k*(k+1) for k in range(1,11)),
            35:max(a+540//a for a in range(1,541) if 540%a==0 and math.gcd(a,540//a)==6),
            36:sum(abs(p.index(2)-p.index(4))==2 for p in permutations(range(1,6))),
            37:sum(max(p)==5 for p in product(range(1,7),repeat=3))/216,
            38:sum(math.gcd(k,60//k)==1 for k in range(1,61) if 60%k==0),
            39:max(x*(24-2*x)/3 for x in range(13)),40:math.sqrt(24*14*7*3)/24,
            41:9+1,42:(3**2-2)**2-2,43:next(n for n in range(2,50,2) if 7*n%11==5),
            44:sum(sum(p)==8 for p in product(range(5),repeat=3)),45:3*5+8/4,
            46:12**2-12**2/2,47:max(n for n in range(30) if math.factorial(30)%12**n==0),
            48:1,49:sum(1/((2*i-1)*(2*i+1)) for i in range(1,10)),50:8-2+4})
        self.check_rows('subject_reasoning',{
            2:7+6,5:2/(2+1+9),12:math.hypot(5-8,7-3),17:math.isqrt(156),
            20:int(str(417+25)[::-1]),22:sum(a==b for a,b in zip('EDUCATION',sorted('EDUCATION'))),
            23:12-120/30,24:len(str(math.factorial(8)))-len(str(math.factorial(8)).rstrip('0')),25:48*(2/3+.5-1),
            27:7-2*2-2*(9-2*4),28:2*2,30:next(n for n in range(8,15) if (31-13+n)%7==3),
            31:(12+15)/2,36:4-1-1,37:sum(p.index('A')<p.index('C') and 'DB' in ''.join(p) for p in permutations('ABCD')),
            39:2+2+1,40:2*3,42:9//3,43:math.comb(7,2)-math.comb(3,2),44:6+4+1,
            45:math.comb(6,3)-2*math.comb(4,2),47:2,50:math.comb(3,2)-1})
        self.check_rows('subject_gk',{37:max(240//2+1,180*2/3),38:round(100*(1.08/1.05-1),2),
            39:24000*.15*.1,42:round(math.sqrt(16/80),3),43:100*(1-1.1*.85),
            45:100*(900-750)/1500,50:100*((120*4+40*8)/(100*4+50*8)-1)})
