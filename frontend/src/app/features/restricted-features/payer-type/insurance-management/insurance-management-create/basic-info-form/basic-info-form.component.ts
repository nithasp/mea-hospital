import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { InsuranceManagementForm } from "@shared/models/forms/insurance-management.form";

import { DocumentCompanyModelComponent } from "../../../shared/document-company-model/document-company-model.component";

@Component({
	selector: "app-basic-info-form",
	templateUrl: "./basic-info-form.component.html",
	styleUrls: ["./basic-info-form.component.scss"]
})
export class BasicInfoFormComponent extends BaseComponent implements OnInit {
	@Input() baseInfoFormControl: FormGroup<InsuranceManagementForm>;

	public disableNotificationOrder: any = true;
	public insuranceItemId: number;
	public isLoading: boolean = false;
	public descMaxChar = TEXT_AREA_MAX_CHARS;

	constructor(
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialog: MatDialog
	) {
		super();
	}

	get isEdit() {
		return !!this.insuranceItemId;
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.insuranceItemId = params.id;
			if (!!this.insuranceItemId) {
				this.disableNotificationOrder = true;
			}
		});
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
