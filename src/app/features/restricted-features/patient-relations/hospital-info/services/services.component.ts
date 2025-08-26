/* eslint-disable prettier/prettier */
import { finalize } from "rxjs/operators";

import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";

import { Department, PageContent, PageResponse, ServicesContent } from "../../core/models/pages";
import { FormatdateService } from "../../core/services/formatdate.service";
import { PopupNormalDiglogComponent } from "../../core/shared/popup-normal-diglog/popup-normal-diglog.component";

// import Swal from 'sweetalert2'
@Component({
	selector: "app-services",
	templateUrl: "./services.component.html",
	styleUrls: ["./services.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class ServicesComponent extends BaseComponent implements OnInit {
	cardList: Department[] = [];
	isLoading = false;
	lastUpdatedDate: string | null = null;

	pageContent!: PageContent | undefined;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private DepartmentService: CmsHttpService,
		private dialog: MatDialog,
		private fmd: FormatdateService,
		private utilityService: UtilityService,
		public sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.fetchServices();
	}

	fetchServices(): void {
		this.isLoading = true;
		this.DepartmentService.getPageContent("SERVICE")
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: async (response: PageResponse) => {
					const servicesContent: ServicesContent = response.data.content as ServicesContent;
					this.cardList = servicesContent.department;
					// console.log('this.cardList', this.cardList)
					this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
				},
				error: (error: any) => {
					console.error("Error fetching services:", error);
				}
			});
	}

	addCard(): void {
		this.router.navigate(["/patient-relations/hospital-information/tabs/service/addservice"], {
			relativeTo: this.route
		});
	}

	editCard(card: Department): void {
		this.router.navigate(["/patient-relations/hospital-information/tabs/service/edited/", card.id], {
			relativeTo: this.route
		});
	}

	deleteCard(card: Department): void {
		const index = this.cardList.findIndex(item => item.id === card.id);
		if (index !== -1) {
			const dialogRef = this.dialog.open(PopupNormalDiglogComponent, { panelClass: "popup-dialog" });
			dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
				if (result) {
					this.cardList.splice(index, 1);
					this.saveAll();
				}
			});
		}
	}

	fetchFile = (filePath: string) => {
		return this.sharedWrapperService.getCmsFile(filePath);
	};

	saveAll(): void {
		this.isLoading = true;
		const updatedPageContent: ServicesContent = {
			title: "Service",
			department: this.cardList
		};
		const handleHttpResult = (response: PageResponse) => {
			this.utilityService.showSnackBarCloseLabel("Update successful!");
			this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
		};
		this.DepartmentService.updatePageContent("SERVICE", updatedPageContent).pipe(this.pickFirstOrUntil()).subscribe({
			next: handleHttpResult,
			error: (error: any) => {
				this.utilityService.showSnackBarCloseLabel("Something went wrong!");
			}
		});
		this.isLoading = false;
	}
}
