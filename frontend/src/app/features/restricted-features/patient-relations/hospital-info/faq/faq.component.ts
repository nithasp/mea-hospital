/* eslint-disable prettier/prettier */
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";

import { FAQContent, PageResponse, QnaItem } from "../../core/models/pages";
import { FormatdateService } from "../../core/services/formatdate.service";
import { PopupNormalDiglogComponent } from "../../core/shared/popup-normal-diglog/popup-normal-diglog.component";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-faq",
	templateUrl: "./faq.component.html",
	styleUrls: ["./faq.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class FaqComponent  extends BaseComponent implements OnInit {
	faqForms: FormGroup[] = [];
	isLoading: boolean = false;
	lastUpdatedDate: string = "";
	i: any;

	constructor(
		private formBuilder: FormBuilder,
		private pageContentService: CmsHttpService,
		private dialog: MatDialog,
		private fmd: FormatdateService,
		private utilityService: UtilityService
	) {
    super()
  }

	ngOnInit(): void {
		this.getPageContent("FAQ");
	}

	getPageContent(pageName: string): void {
		this.pageContentService.getPageContent(pageName).pipe(this.pickFirstOrUntil()).subscribe({
			next:(response: PageResponse) => {
				const content = response.data.content as FAQContent;
				this.faqForms = content.qna.map(qna => {
					const formGroup = this.createFaqForm("", "");
					setTimeout(() => {
						formGroup.patchValue({
							question: qna.question,
							answer: qna.answer
						});
					}, 0);
					return formGroup;
				});
				// console.log('this.faqForms',this.faqForms[0].value)
				this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
			},
			error:(error: any) => {
				console.error("Error fetching FAQs:", error);
			}
  });
	}

	createFaqForm(question: string, answer: string): FormGroup {
		return this.formBuilder.group({
			question: [question, Validators.required],
			answer: [answer, Validators.required]
		});
	}

	addFaqForm() {
		const form = this.createFaqForm("", "");
		this.faqForms.push(form);
	}

	removeFaqForm(index: number) {
		if (index !== 0) {
			const dialogRef = this.dialog.open(PopupNormalDiglogComponent, { panelClass: "popup-dialog" });
			dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
				if (result) {
					this.faqForms.splice(index, 1);
					this.saveAll();
				}
			});
		}
	}

	saveAll() {
		this.isLoading = true;
		const faqData: QnaItem[] = this.faqForms.map((f, index) => ({
			id: index + 1,
			question: f.value.question,
			answer: f.value.answer
		}));

		const contentData = {
			title: "FAQ",
			qna: faqData
		};

		this.pageContentService.updatePageContent("FAQ", contentData).pipe(this.pickFirstOrUntil()).subscribe({
			next:response => {
				this.utilityService.showSnackBarCloseLabel("Update successful!");
				// console.log("All FAQs saved:", response);
				this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
			},
			error:(error: any) => {
				this.utilityService.showSnackBarCloseLabel("Error saving FAQs:", error);
				console.error("Error saving FAQs:", error);
			}
  });
		this.isLoading = false;
	}
}
