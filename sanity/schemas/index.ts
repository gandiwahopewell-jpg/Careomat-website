import { postSchema } from "./post";
import { categorySchema } from "./category";
import { authorSchema } from "./author";
import { seoSchema } from "./seo";
import { projectSchema } from "./project";
import { stlTableBlock } from "./stlTableBlock";
import { contactSubmissionSchema } from "./contactSubmission";
import { surveyResponseSchema } from "./surveyResponse";

export const schemaTypes = [
  postSchema,
  categorySchema,
  authorSchema,
  seoSchema,
  projectSchema,
  stlTableBlock,
  contactSubmissionSchema,
  surveyResponseSchema,
];

export { postSchema, categorySchema, authorSchema, seoSchema, projectSchema, stlTableBlock, contactSubmissionSchema, surveyResponseSchema };
