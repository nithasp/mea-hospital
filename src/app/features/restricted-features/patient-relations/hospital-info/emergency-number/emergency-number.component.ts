/* eslint-disable prettier/prettier */
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";

import { Service } from "../../core/models/cms";
import { EmergencyContent, PageResponse } from "../../core/models/pages";
import { FormatdateService } from "../../core/services/formatdate.service";
import { PhoneExtValidator, PhoneNumberValidator } from "../../core/shared/phone-number.validator";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-emergency-number",
	templateUrl: "./emergency-number.component.html",
	styleUrls: ["./emergency-number.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class EmergencyNumberComponent  extends BaseComponent implements OnInit {
	emergencyService?: Service;
	title: string = "";
	phone_no: string = "";
	ext: string = "";
	desc: string = "";
	emergencyForm!: FormGroup;
	isLoading = false;
	lastUpdatedDate: string | null = null;

	constructor(
		private pageContentService: CmsHttpService,
		private formBuilder: FormBuilder,
		private fmd: FormatdateService,
		private utilityService: UtilityService
	) {
    super()
  }

	ngOnInit(): void {
		this.getPageContent("EMERGENCY_NO");
		this.initForm();
	}

	initForm(): void {
		this.emergencyForm = this.formBuilder.group({
			title: ["", Validators.required],
			phone_no: new FormControl("", [Validators.required, PhoneNumberValidator]),
			ext: new FormControl("", [PhoneExtValidator]),
			desc: ["", Validators.required]
		});
	}

	getPageContent(pageName: string): void {
		this.pageContentService.getPageContent(pageName).pipe(this.pickFirstOrUntil()).subscribe((response: PageResponse) => {
			if (response.status.code === 1000) {
				const content = response.data.content as EmergencyContent;
				this.emergencyForm.patchValue({
					title: content.title,
					phone_no: content.phone_no,
					ext: content.ext,
					desc: content.desc
				});
				this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
			}
		});
	}

	updateFormData(): void {
		if (this.emergencyService) {
			this.emergencyForm.patchValue({
				title: this.emergencyService.title,
				phone_no: this.emergencyService.phone_no,
				ext: this.emergencyService.ext,
				desc: this.emergencyService.desc
			});
		}
	}

	updateEmergencyService() {
		this.isLoading = true;
		try {
			if (this.emergencyForm && !this.emergencyForm.invalid) {
				const updatedService: Service = {
					...this.emergencyService!,
					title: this.emergencyForm.value.title,
					phone_no: this.emergencyForm.value.phone_no,
					ext: this.emergencyForm.value.ext,
					desc: this.emergencyForm.value.desc
				};

				const handleHttpResult = (response: PageResponse) => {
					this.utilityService.showSnackBarCloseLabel("Update successful!");
					this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
				};
				this.pageContentService.updatePageContent("EMERGENCY_NO", updatedService).pipe(this.pickFirstOrUntil()).subscribe(handleHttpResult);
			}
		} catch (e) {
			console.error(e);
		} finally {
			this.lastUpdatedDate = new Date().toLocaleString();
			this.isLoading = false;
		}
	}
}
