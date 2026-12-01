import { Component } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';

@Component({
  selector: 'app-project-setup',
  templateUrl: './project-setup.component.html',
  styleUrl: './project-setup.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]
})
export class ProjectSetupComponent {
  
}
