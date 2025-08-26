import { Observable } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RelationContactPersonFormComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-perosn-form/relation-contact-person-form.component";
import { RelationContactPersonFormModalComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-person-form-modal/relation-contact-person-form-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { RelationEntityEnum } from "@shared/enums/relation-entity.enum";
import { RelativeContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";

@Component({
	selector: "app-relation-contact-person-block",
	templateUrl: "./relation-contact-person-block.component.html",
	styleUrls: ["./relation-contact-person-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class RelationContactPersonBlockComponent extends BaseComponent implements AfterViewInit {
	@ViewChild(RelationContactPersonFormComponent) relationContactPersonFormComponent: RelationContactPersonFormComponent;

	@Input() isEditMode = false;
	@Input() entityId: string | null = null;
	@Input() isLoading = false;
	@Input() entityName: string | undefined = "";
	@Input() savedRelativeContactPerson: RelativeContactPersonViewModel[] = [];
	@Input() showAddMoreOption = true;
	@Input() saveRelativeContactPersonFn: (
		emergencyContactFormModelComponent: RelationContactPersonFormModalComponent
	) => Observable<RelativeContactPersonViewModel>;

	relationEntityEnum = RelationEntityEnum;

	@Output() dataUpdated = new EventEmitter<StaffBasicInfoViewModel>();

	constructor(private matDialog: MatDialog, private cdRef: ChangeDetectorRef) {
		super();
	}

	ngAfterViewInit() {
		this.setDefaultContactPerson();
	}

	editClickHandler(data: {
		index: number | null;
		relativeContactPerson: RelativeContactPersonViewModel | RelativeContactPersonFormModel | null;
	}) {
		this.openRelativeContactModal(true, data.index, data.relativeContactPerson as RelativeContactPersonViewModel);
	}

	openRelativeContactModal(
		isEditMode: boolean,
		index: number | null = null,
		relativeContactPerson: RelativeContactPersonViewModel | null = null
	) {
		const dialogRef = this.matDialog
			.open(RelationContactPersonFormModalComponent, {
				autoFocus: false,
				data: {
					isEditMode,
					id: this.entityId,
					selectedAddress: relativeContactPerson,
					savedAddresses: this.savedRelativeContactPerson,
					saveRelativeContactPersonFn: this.saveRelativeContactPersonFn
				},
				width: MODAL_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffBasicInfoViewModel) => {
					if (data) {
						this.dataUpdated.emit(data);
					}
				}
			});
	}

	private setDefaultContactPerson() {
		if (!this.isEditMode && Array.isArray(this.savedRelativeContactPerson) && this.relationContactPersonFormComponent) {
			this.relationContactPersonFormComponent.locallyAddedRelationContactPerson.push(
				...this.savedRelativeContactPerson.map(contact => RelativeContactPersonFormModel.mapFromViewModel(contact))
			);
			this.cdRef.detectChanges();
		}
	}
}
