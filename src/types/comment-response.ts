import {CommentType} from "./comment.type";

export type CommentResponse = {
  allCount: number,
  comments: CommentType[]
}
