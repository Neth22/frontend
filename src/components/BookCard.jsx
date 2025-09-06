import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Heart, Download } from "lucide-react";

const BookCard = ({ book, isPremium = false }) => {
  return (
    <Card className="group hover:shadow-lg transition-shadow duration-200">
      <div className="relative">
        <img
          src={book.cover}
          alt={book.title}
          className="w-full h-48 object-cover rounded-t-lg"
        />
        {isPremium && (
          <Badge className="absolute top-2 right-2 bg-amber-600">Premium</Badge>
        )}
        <div className="absolute top-2 left-2">
          <Badge variant="secondary" className="text-xs">
            {book.emotion}
          </Badge>
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-slate-800 mb-1 line-clamp-1">
          {book.title}
        </h3>
        <p className="text-sm text-slate-600 mb-2">{book.author}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 text-amber-400 fill-current" />
            <span className="text-sm text-slate-600">{book.rating}</span>
          </div>
          <div className="flex space-x-1">
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
              <Heart className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BookCard;
