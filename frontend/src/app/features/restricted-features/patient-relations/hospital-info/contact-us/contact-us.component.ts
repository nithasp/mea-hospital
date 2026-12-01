/* eslint-disable prettier/prettier */
import { HttpClient } from "@angular/common/http";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";

import { ContactUs, PageResponse } from "../../core/models/pages";
import { FormatdateService } from "../../core/services/formatdate.service";
import { PhoneExtValidator } from "../../core/shared/phone-number.validator";
import { PopupNormalDiglogComponent } from "../../core/shared/popup-normal-diglog/popup-normal-diglog.component";

@Component({
	selector: "app-contact-us",
	templateUrl: "./contact-us.component.html",
	styleUrls: ["./contact-us.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class ContactUsComponent extends BaseComponent implements OnInit {
	contactForm!: FormGroup;
	name: string | null = null;
	checkboxes = ["Name", "Phone", "Topic", "Content"];
	daysOfWeek: string[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

	ClinicForm: FormGroup[] = [];
	clinics: any;
	isLoading: boolean = false;
	lastUpdatedDate: string | null;

	constructor(
		private formBuilder: FormBuilder,
		private pageContentService: CmsHttpService,
		private http: HttpClient,
		private dialog: MatDialog,
		private fmd: FormatdateService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit(): void {
		this.initContactForm();
		this.createClinicForm();
		this.getContactUs();
	}

	initContactForm(): void {
		this.contactForm = this.formBuilder.group({
			contact: ["", Validators.required],
			contact_type: this.formBuilder.group({}),
			address_detail: ["", Validators.required],
			start_working_date: [""],
			end_working_date: [""],
			start_working_time: [""],
			end_working_time: [""]
		});
	}

	getContactUs(): void {
		this.pageContentService.getPageContent("CONTACT_US").pipe(this.pickFirstOrUntil()).subscribe((response: PageResponse) => {
			if (response.status.code === 1000) {
				const content = response.data.content as ContactUs;
				const workDateSplit = content.work_date?.split("-");
				const workTimeSplit = content.work_time?.split("-");
				this.contactForm.patchValue({
					contact: content.email,
					address_detail: content.address,
					start_working_date: workDateSplit ? workDateSplit[0].trim() : undefined,
					end_working_date: workDateSplit ? workDateSplit[1].trim() : undefined,
					start_working_time: workTimeSplit ? workTimeSplit[0].trim() : undefined,
					end_working_time: workTimeSplit ? workTimeSplit[1].trim() : undefined
				});
				// console.log('this.contactForm', this.contactForm)

				content.clinics.forEach((clinic: any, index: number) => {
					if (index > 0) this.addClinic();

					this.ClinicForm[index].patchValue({
						title: clinic.name,
						phoneNumber: clinic.phone1,
						note: clinic.noted
					});
				});
			}
			this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
		});
	}

	saveAll(): void {

		console.log("errors", this.contactForm.errors, this.contactForm.valid);
		if (this.contactForm.valid && this.areClinicFormsValid()) {
			this.isLoading = true;
			const contactData = this.contactForm.value;
			const clinicsData = this.ClinicForm.map(clinicForm => clinicForm.value);
			console.log("contactData", contactData);
			console.log("clinicsData", clinicsData);
			const body = {
				title: "CONTACT_US",
				email: contactData.contact,
				address: contactData.address_detail,
				work_date: contactData.start_working_date + "-" + contactData.end_working_date,
				work_time: contactData.start_working_time + "-" + contactData.end_working_time,
				clinics: clinicsData.map((clinic: any) => ({
					name: clinic.title,
					phone1: clinic.phoneNumber,
					noted: clinic.note
				}))
			};
			// console.log('content', body)
			this.pageContentService.updatePageContent("CONTACT_US", body).pipe(this.pickFirstOrUntil()).subscribe((response: PageResponse) => {
				if (response.status.code === 1000) {
					this.isLoading = false;
					this.utilityService.showSnackBarCloseLabel("Update successful!");
					this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
				} else {
					console.log("Error saving data:", response.status);
				}
			});
		} else {
			this.handleFormValidationErrors();
		}
	}

	// handleFormValidationErrors() {
	//   Object.keys(this.contactForm.controls).forEach(key => {
	//     const control = this.contactForm.get(key);
	//     if (control?.errors != null) {
	//       Object.keys(control.errors).forEach(keyError => {
	//         this.markFormGroupAsTouched(this.contactForm);
	//         // console.log('Key: ' + key + ', Error: ' + keyError + ',  value: ');
	//       });
	//     }
	//   });
	// }
	handleFormValidationErrors() {
		this.markFormGroupAsTouched(this.contactForm);
		this.ClinicForm.forEach(clinicForm => this.markFormGroupAsTouched(clinicForm));
	}

	markFormGroupAsTouched(formGroup: FormGroup) {
		Object.values(formGroup.controls).forEach(control => {
			control.markAsTouched();
			if (control instanceof FormGroup) {
				this.markFormGroupAsTouched(control);
			}
		});
	}

	createClinicForm(): void {
		const clinicFormGroup = this.formBuilder.group({
			title: ["", Validators.required],
			phoneNumber: new FormControl("", [Validators.required, PhoneExtValidator]),
			note: [""]
		});
		this.ClinicForm.push(clinicFormGroup);
	}

	addClinic(): void {
		this.createClinicForm();
	}

	areClinicFormsValid(): boolean {
		return this.ClinicForm.every(form => form.valid);
	}

	removeClinic(index: number): void {
		if (index !== 0) {
			const dialogRef = this.dialog.open(PopupNormalDiglogComponent, { panelClass: "popup-dialog" });
			dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
				if (result) {
					this.ClinicForm.splice(index, 1);
				}
			});
		}
	}

	get contactControl() {
		return this.contactForm.get("contact");
	}

	getErrorMessage(controlName: string): string {
		const control = this.contactForm.get(controlName);

		if (control && control.touched && control.invalid) {
			if (control.hasError("required")) {
				return `The ${controlName} field is required.`;
			}
			if (control.hasError("email")) {
				return `The ${controlName} field must be a valid email address.`;
			}
			if (control.hasError("maxLength")) {
				const maxLengthError = control.getError("maxLength");
				return `The ${controlName} field should not exceed ${maxLengthError.requiredLength} characters.`;
			}
		}

		return "";
	}
}
