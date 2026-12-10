import numpy as np
import pandas as pd
FEATURES=['pu','du','route','hour_sin','hour_cos','dow_sin','dow_cos','weekend','month_sin','month_cos']
CATS=['pu','du','route']
def make_features(frame):
    t=pd.to_datetime(frame['pickup'],errors='raise')
    pu=pd.to_numeric(frame['pu'],errors='raise'); du=pd.to_numeric(frame['du'],errors='raise')
    if t.isna().any() or not (pu.between(1,263)&du.between(1,263)&(pu%1==0)&(du%1==0)).all(): raise ValueError('Invalid timestamp or zone')
    if t.dt.tz is not None: raise ValueError('Supply naive NYC local departure timestamps')
    hour=t.dt.hour+t.dt.minute/60
    day=t.dt.dayofweek; month=t.dt.month-1
    p=pu.astype(int).astype(str); d=du.astype(int).astype(str)
    return pd.DataFrame({'pu':p,'du':d,'route':p+'_'+d,'hour_sin':np.sin(2*np.pi*hour/24),'hour_cos':np.cos(2*np.pi*hour/24),'dow_sin':np.sin(2*np.pi*day/7),'dow_cos':np.cos(2*np.pi*day/7),'weekend':(day>=5).astype(int),'month_sin':np.sin(2*np.pi*month/12),'month_cos':np.cos(2*np.pi*month/12)},index=frame.index)[FEATURES]
