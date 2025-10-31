import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { X, Printer } from 'lucide-react'

const BarcodeGenerator = ({ product, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Barcode Generator</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <h3 className="font-semibold mb-2">{product.name}</h3>
            <p className="text-sm text-gray-500 mb-4">Code: {product.code}</p>
            
            {/* Barcode placeholder */}
            <div className="bg-white border p-4 rounded">
              <div className="font-mono text-xs mb-2">||||| |||| ||||| ||||</div>
              <div className="text-sm">{product.barcode || product.code}</div>
            </div>
          </div>
          
          <Button className="w-full">
            <Printer className="h-4 w-4 mr-2" />
            Print Barcode Label
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default BarcodeGenerator
