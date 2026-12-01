import { ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PayerCompanyContractMgtItemForm } from "@shared/models/forms/payer-company-contract-mgmt.form";

import { DocumentCompanyModelComponent } from "../../../shared/document-company-model/document-company-model.component";

@Component({
	selector: "app-basic-info-form",
	templateUrl: "./basic-info-form.component.html",
	styleUrls: ["./basic-info-form.component.scss"]
})
export class BasicInfoFormComponent extends BaseComponent implements OnInit {
	@Input() baseInfoFormControl: FormGroup<PayerCompanyContractMgtItemForm>;
	@Input() companyItemId: any;

	constructor(
		private router: Router,
		private activateRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private fb: FormBuilder,
		private changeDetectorRef: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit() {
		if (!this.baseInfoFormControl) {
			this.baseInfoFormControl = this.fb.group(new PayerCompanyContractMgtItemForm());
		}
	}

	public updateValidity() {
		this.baseInfoFormControl.updateValueAndValidity();
	}

	public openDocumentCompany() {
		this.matDialog.open(DocumentCompanyModelComponent, {
			autoFocus: false,
			width: "1260px"
		});
	}
}
