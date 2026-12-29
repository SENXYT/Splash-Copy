"""Leise Nachtstimmung als nahtlose Schleife, komplett berechnet: Wind, tiefer Ton, ferne Grillen."""
import numpy as np,sys,soundfile as sf
sr=32000;T=48;n=sr*T;r=np.random.default_rng(5);t=np.arange(n)/sr
def rausch(lo,hi):
    f=np.fft.rfftfreq(n,1/sr);s=np.fft.rfft(r.standard_normal(n));s*=np.exp(-((np.log(f+1e-6)-np.log((lo*hi)**.5))/np.log((hi/lo)**.5))**2);x=np.fft.irfft(s,n);return x/np.abs(x).max()
per=lambda k,p=0:np.sin(2*np.pi*k*t/T+p)
wind=rausch(120,500)*(.55+.25*per(3)+.2*per(7,1))+rausch(500,1400)*(.12+.1*per(4,2)+.05*per(11))
tief=.16*np.sin(2*np.pi*55*t)*(.6+.4*per(2))+.1*np.sin(2*np.pi*82.5*t)*(.5+.5*per(3,2))
g=np.zeros(n)
for s in range(0,T*10,1):
    if (s//10)%4 in(0,1,2) and s%10<6:
        a=int((s/10)*sr);d=int(.045*sr);
        if a+d<n:g[a:a+d]+=np.sin(2*np.pi*4300*np.arange(d)/sr)*np.hanning(d)*(.5+.5*per(5)[a])
L=wind*.5+tief+g*.05;R=np.roll(wind,900)*.5+tief+np.roll(g,300)*.035
x=np.stack([L,R],1);sf.write(sys.argv[1],x/np.abs(x).max()*.5,sr)
