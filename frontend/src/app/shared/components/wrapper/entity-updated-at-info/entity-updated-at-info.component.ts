import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges, TemplateRef } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { Person } from "@shared/models/view/person.view";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-entity-updated-at-info",
	standalone: true,
	imports: [CommonModule, TranslocoModule, IconComponent, CommonDateTimePipe, IsEmptyPipe, PersonComponent],
	templateUrl: "./entity-updated-at-info.component.html",
	styleUrls: ["./entity-updated-at-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class EntityUpdatedAtInfoComponent implements OnInit, OnChanges {
	@Input() updatedAt?: string;
	@Input() updatedBy?: IRecordedBy;
	@Input() templateRef: TemplateRef<any>;
	@Input() borderColor: string = "border-accent-100";
	@Input() isVerticalSmall: boolean = false;
	@Input() isHorizontalSmall: boolean = false;

	updatedByUser: Person;

	ngOnInit() {
		this.setUpdatedByName();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["updatedBy"] && !changes["updatedBy"].firstChange) {
			this.setUpdatedByName();
		}
	}

	setUpdatedByName() {
		if (!this.updatedBy?.personDetail) {
			return;
		}
		this.updatedByUser = Person.mapFromMinifiedPatientDetails(this.updatedBy.personDetail);
	}
}
