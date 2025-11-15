import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { registerLocaleData } from '@angular/common';
import localeEnIN from '@angular/common/locales/en-IN';

registerLocaleData(localeEnIN);

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
