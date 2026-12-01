import { takeUntil } from "rxjs/operators";

import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RelationEntityEnum } from "@shared/enums/relation-entity.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { RelativeContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";

@Component({
	selector: "app-relation-contact-person-card",
	templateUrl: "./relation-contact-person-card.component.html",
	styleUrls: ["./relation-contact-person-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class RelationContactPersonCardComponent extends BaseComponent implements OnInit {
	@Input() viewData: RelativeContactPersonViewModel[] = [];
	@Input() formData: RelativeContactPersonFormModel[] = [];
	@Input() relationEntity: RelationEntityEnum;
	@Input() isEditAllowed = true;
	@Input() bindAddress = false;
	@Input() mode: "view" | "edit" = "view";
	@Input() editIndex: number;

	translationLanguageEnum = TranslationLanguageEnum;
	relationEntityEnum = RelationEntityEnum;
	activeLanguage = TranslationLanguageEnum.ENGLISH;

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		relativeContactPerson: RelativeContactPersonViewModel | RelativeContactPersonFormModel | null;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnInit() {
		this.handleLanguageChange();
	}

	onEditClicked(index: number, relativeContactPerson: RelativeContactPersonViewModel | RelativeContactPersonFormModel) {
		this.editClicked.emit({ index, relativeContactPerson });
	}

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}

	private handleLanguageChange() {
		this.activeLanguage = this.translocoService.getActiveLang() as TranslationLanguageEnum;
		this.translocoService.langChanges$.pipe(takeUntil(this.unsubscribe$)).subscribe({
			next: lang => (this.activeLanguage = lang as TranslationLanguageEnum)
		});
	}
}
