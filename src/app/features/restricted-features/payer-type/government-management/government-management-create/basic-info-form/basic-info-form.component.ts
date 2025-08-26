import { Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { GovernmentManagementForm } from "@shared/models/forms/government-management.form";

import { DocumentCompanyModelComponent } from "../../../shared/document-company-model/document-company-model.component";

@Component({
	selector: "app-basic-info-form",
	templateUrl: "./basic-info-form.component.html",
	styleUrls: ["./basic-info-form.component.scss"]
})
export class BasicInfoFormComponent extends BaseComponent {
	@Input() baseInfoFormControl: FormGroup<GovernmentManagementForm>;
	@Input() governmentInfoItemId: number;
	public isLoading: boolean = false;

	constructor(
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialog: MatDialog
	) {
		super();
	}

	get isEdit() {
		return !!this.governmentInfoItemId;
	}

	public updateValidity() {
		this.baseInfoFormControl.updateValueAndValidity();
	}

	public openDocumentCompany() {
		this.matDialog
			.open(DocumentCompanyModelComponent, {
				autoFocus: false,
				width: "1260px"
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {}
			});
	}
}
