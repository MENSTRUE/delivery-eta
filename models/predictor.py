from pathlib import Path
import numpy as np
import pandas as pd
import joblib
from features import make_features,CATS
class DeliveryETA:
    def __init__(self,root):
        root=Path(root); self.b=joblib.load(root/'champion.joblib'); self.model=self.b['model']
        if self.b['kind']=='catboost':
            from catboost import CatBoostRegressor
            self.model=CatBoostRegressor(); self.model.load_model(str(root/'champion.cbm'))
    def predict(self,frame):
        x=make_features(frame); k=self.b['kind']
        if k=='global': p=np.full(len(x),self.model)
        elif k=='route': p=x.route.map(self.model).fillna(self.b['global_median'])
        elif k=='lightgbm':
            for c in CATS:x[c]=pd.Categorical(x[c],categories=self.b['categories'][c])
            p=self.model.predict(x)
        else:p=self.model.predict(x)
        return np.maximum(np.asarray(p,dtype=float),0)
