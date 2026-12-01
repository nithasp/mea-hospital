import { Component } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';

@Component({
  selector: 'app-work-list',
  templateUrl: './work-list.component.html',
  styleUrls: ['./work-list.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }]
})
export class WorkListComponent extends BaseComponent {
  public isViewOnly: boolean = false;

  constructor(private _ipdRequestStateService: IPDRequestStateService) {
    super();
  }

  ngOnInit(): void {
    this._ipdRequestStateService._currentIPDAdmission$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.is_discharged) this.isViewOnly = true;
		});
    this.toggleSaveAllVisibility(!this.isViewOnly);
  }

  override ngOnDestroy(): void {
    super.ngOnDestroy();

    this.toggleSaveAllVisibility(true);
  }

  toggleSaveAllVisibility(isVisible: boolean) {
    const config = this._ipdRequestStateService.ipdConfig;
		if (config) {
			const newValue = { ...config, showSaveAll: isVisible };
			this._ipdRequestStateService.setComponentConfig(newValue);
		}
  }
}
