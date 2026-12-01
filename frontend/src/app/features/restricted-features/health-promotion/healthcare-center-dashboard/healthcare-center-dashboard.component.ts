import { Component } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { DashboardComponent } from './dashboard/dashboard.component';

@Component({
  selector: 'app-healthcare-center-dashboard',
  templateUrl: './healthcare-center-dashboard.component.html',
  styleUrls: ['./healthcare-center-dashboard.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthcareCenterDashboardComponent {
  componentRef: DashboardComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}
