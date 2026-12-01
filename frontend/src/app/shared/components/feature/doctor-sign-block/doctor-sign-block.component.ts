import { CommonModule } from "@angular/common";
import { Component, Input, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatDateTime } from "@shared/functions/date.functions";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-doctor-sign-block",
	standalone: true,
	imports: [CommonModule, TranslocoModule, BlockInfoComponent, InputCheckboxComponent, IconComponent],
	templateUrl: "./doctor-sign-block.component.html",
	styleUrls: ["./doctor-sign-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class DoctorSignBlockComponent extends BaseComponent implements OnInit {
	@Input() signCheckBoxControl: FormControl;
	@Input() signedDate: string;
	@Input() isDisabled: boolean = false;

	public currentUser: AppUserViewModel;

	constructor(private authenticationService: AuthenticationService) {
		super();
	}

	ngOnInit(): void {
		this.getCurrentUser();

		if (!this.signCheckBoxControl) {
			this.signCheckBoxControl = new FormControl(null);
		}
	}

	private getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
			}
		});
	}

	public checkBoxChanged(selectedValue: boolean) {
    this.signCheckBoxControl.setValue(selectedValue);
		if (this.signCheckBoxControl.value) {
			this.signedDate = formatDateTime(new Date(), "HH:mm DD-MM-YYYY");
		}
	}
}
