import { Routes } from '@angular/router';
import { WelcomeComponent } from './features/welcome/welcome.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { ProductSelectionComponent } from './features/product-selection/product-selection.component';
import { DesignGenerationComponent } from './features/design/design-generation.component';

export const routes: Routes = [
  { path: '', component: WelcomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'product-selection', component: ProductSelectionComponent },
  { path: 'design', component: DesignGenerationComponent },
  { path: '**', redirectTo: '' },
];
