namespace LeetCode
{
    internal class Program
    {
        public static void SumCalculate(string[] args)
        {
            string number1;
            string number2;
            int result;

            Console.Write("Enter the first number: ");
            number1 = Console.ReadLine() ?? string.Empty;
            Console.Write("Enter the second number: ");
            number2 = Console.ReadLine() ?? string.Empty;

            //test
            if (Int32.TryParse(number1, out int num1) && Int32.TryParse(number2, out int num2))
            {
                result = num1 + num2;
                Console.Write("The result is: " + result);
            }
            else
            {
                Console.WriteLine("Invalid input. Please enter valid integers.");
            }
        }



        static void Main(string[] args)
        {

        }


    }
}
