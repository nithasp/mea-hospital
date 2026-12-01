import { Component } from '@angular/core';
import { HealthTeamTableComponent } from './health-team-table/health-team-table.component';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';

@Component({
  selector: 'app-health-team',
  templateUrl: './health-team.component.html',
  styleUrls: ['./health-team.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthTeamComponent {
  componentRef: HealthTeamTableComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}
