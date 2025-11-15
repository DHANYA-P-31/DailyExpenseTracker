import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { SignupComponent } from './features/auth/signup/signup.component';
import { AddExpenseComponent } from './features/transactions/add-expense/add-expense.component';
import { ExpenseListComponent } from './features/transactions/expense-list/expense-list.component';
import { ReportsComponent } from './features/reports/reports/reports.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
	{ path: 'login', component: LoginComponent },
	{ path: 'signup', component: SignupComponent },
	{
		path: '',
		canActivate: [authGuard],
		children: [
			{ path: '', redirectTo: 'transactions', pathMatch: 'full' },
			{ path: 'transactions', component: ExpenseListComponent },
			{ path: 'add', component: AddExpenseComponent },
			{ path: 'reports', component: ReportsComponent },
		],
	},
	{ path: '**', redirectTo: '' },
];
